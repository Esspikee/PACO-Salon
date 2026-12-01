import {DatabaseSync} from 'node:sqlite'
import {existsSync} from 'node:fs'
import {mkdir, writeFile} from 'node:fs/promises'
import path from 'node:path'

export const databaseName = 'salon.sqlite'

function useDatabase(filename, options, callback) {
  const db = new DatabaseSync(filename, options)
  try {
    db.exec('PRAGMA busy_timeout = 5000')
    if (!options.readOnly) db.exec('PRAGMA synchronous = EXTRA')
    return callback(db)
  } finally {
    db.close()
  }
}

function transaction(db, callback) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = callback()
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

function schemaVersion(db) {
  return db.prepare('PRAGMA user_version').get().user_version
}

function readSnapshot(db) {
  if (schemaVersion(db) !== 1) throw new Error('Versión de base de datos JOSEPP incompatible.')
  const board = JSON.parse(db.prepare('SELECT payload FROM board WHERE id = 1').get().payload)
  const metadata = db.prepare('SELECT payload, generation FROM ticket_state WHERE id = 1').get()
  const tickets = db.prepare('SELECT payload FROM ticket_lines ORDER BY rowid').all().map(row => JSON.parse(row.payload))
  return {board, tickets: {...JSON.parse(metadata.payload), tickets}, generation: metadata.generation}
}

export function readSalonDatabase(filename) {
  return useDatabase(filename, {readOnly: true}, db => {
    db.exec('BEGIN')
    return readSnapshot(db)
  })
}

export class SalonDatabase {
  constructor(directory) {
    this.directory = directory
    this.filename = path.join(directory, databaseName)
  }

  async initialize(loadLegacy) {
    await mkdir(this.directory, {recursive: true})
    const marker = path.join(this.directory, 'sqlite-initialized')
    if (existsSync(marker) && !existsSync(this.filename)) {
      throw new Error(`Falta ${this.filename}. Restaura un respaldo de SQLite antes de iniciar.`)
    }
    const version = useDatabase(this.filename, {}, schemaVersion)
    if (version === 0) {
      if (existsSync(marker)) throw new Error('La base de datos de JOSEPP está vacía. Restaura un respaldo de SQLite.')
      const {board, tickets} = await loadLegacy()
      useDatabase(this.filename, {}, db => transaction(db, () => {
        // Another startup may already have imported the same folder.
        if (schemaVersion(db) !== 0) return
        db.exec(`
          CREATE TABLE board (id INTEGER PRIMARY KEY CHECK (id = 1), version INTEGER NOT NULL, payload TEXT NOT NULL) STRICT;
          CREATE TABLE ticket_state (id INTEGER PRIMARY KEY CHECK (id = 1), generation INTEGER NOT NULL, payload TEXT NOT NULL) STRICT;
          CREATE TABLE ticket_lines (id TEXT NOT NULL UNIQUE, payload TEXT NOT NULL) STRICT;
          PRAGMA user_version = 1;
        `)
        db.prepare('INSERT INTO board VALUES (1, ?, ?)').run(board.version, JSON.stringify(board))
        const {tickets: lines, ...metadata} = tickets
        db.prepare('INSERT INTO ticket_state VALUES (1, 0, ?)').run(JSON.stringify(metadata))
        const insert = db.prepare('INSERT INTO ticket_lines VALUES (?, ?)')
        for (const line of lines) insert.run(line.id, JSON.stringify(line))
      }))
    }
    const snapshot = readSalonDatabase(this.filename)
    this.ticketGeneration = snapshot.generation
    if (!existsSync(marker)) await writeFile(marker, 'JOSEPP SQLite\n', {flush: true})
    return snapshot
  }

  saveBoard(board, previousVersion) {
    useDatabase(this.filename, {}, db => {
      const result = db.prepare('UPDATE board SET version = ?, payload = ? WHERE id = 1 AND version = ?')
        .run(board.version, JSON.stringify(board), previousVersion)
      if (result.changes !== 1) throw new Error('El tablero cambió en otro proceso. Reinicia la instancia de JOSEPP.')
    })
  }

  saveTickets(next, previous) {
    const {tickets, ...metadata} = next
    const previousLines = new Map(previous.tickets.map(line => [line.id, line]))
    useDatabase(this.filename, {}, db => transaction(db, () => {
      const result = db.prepare('UPDATE ticket_state SET generation = generation + 1, payload = ? WHERE id = 1 AND generation = ?')
        .run(JSON.stringify(metadata), this.ticketGeneration)
      if (result.changes !== 1) throw new Error('Los tickets cambiaron en otro proceso. Reinicia la instancia de JOSEPP.')
      const upsert = db.prepare('INSERT INTO ticket_lines VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET payload = excluded.payload')
      for (const line of tickets) {
        const payload = JSON.stringify(line)
        if (payload !== JSON.stringify(previousLines.get(line.id))) upsert.run(line.id, payload)
        previousLines.delete(line.id)
      }
      const remove = db.prepare('DELETE FROM ticket_lines WHERE id = ?')
      for (const id of previousLines.keys()) remove.run(id)
    }))
    this.ticketGeneration++
  }

  backup(filename) {
    useDatabase(this.filename, {readOnly: true}, db => {
      db.prepare('VACUUM INTO ?').run(filename)
    })
    return readSalonDatabase(filename)
  }
}
