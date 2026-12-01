import mysql from 'mysql2/promise'
import {readFile} from 'node:fs/promises'

export async function openMySqlDatabase(env = process.env) {
  const {SALON_MYSQL_HOST: host, SALON_MYSQL_USER: user, SALON_MYSQL_DATABASE: database,
    SALON_MYSQL_PASSWORD: password, SALON_MYSQL_CA_FILE: caFile} = env
  if (!host || !user || !database || !password) {
    throw new Error('Configura SALON_MYSQL_HOST, SALON_MYSQL_USER, SALON_MYSQL_DATABASE y SALON_MYSQL_PASSWORD.')
  }
  const port = Number(env.SALON_MYSQL_PORT || 3306)
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Puerto MySQL inválido.')
  const local = ['localhost', '127.0.0.1', '::1'].includes(host)
  const ssl = !local || caFile ? {
    rejectUnauthorized: true,
    verifyIdentity: true,
    ...(caFile ? {ca: await readFile(caFile, 'utf8')} : {})
  } : undefined
  return new MySqlSalonDatabase(mysql.createPool({
    host, port, user, database, password, ssl,
    allowPublicKeyRetrieval: local && !ssl,
    charset: 'utf8mb4', connectionLimit: 4, connectTimeout: 5000,
    supportBigNumbers: true, bigNumberStrings: true
  }), env.SALON_MYSQL_IMPORT === '1')
}

const schema = [
  `CREATE TABLE IF NOT EXISTS josepp_board (
    id TINYINT PRIMARY KEY, version BIGINT NOT NULL, payload LONGTEXT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS josepp_ticket_state (
    id TINYINT PRIMARY KEY, generation BIGINT NOT NULL, payload LONGTEXT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS josepp_ticket_lines (
    position BIGINT AUTO_INCREMENT PRIMARY KEY, id VARBINARY(400) NOT NULL UNIQUE, payload LONGTEXT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
]

class MySqlSalonDatabase {
  constructor(pool, allowImport) {
    this.pool = pool
    this.allowImport = allowImport
  }

  async withTransaction(work, consistentRead = false) {
    const connection = await this.pool.getConnection()
    try {
      if (consistentRead) {
        await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ')
        await connection.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY')
      } else {
        await connection.beginTransaction()
      }
      const result = await work(connection)
      await connection.commit()
      return result
    } catch (error) {
      try {await connection.rollback()} catch {connection.destroy()}
      throw error
    } finally {
      connection.release()
    }
  }

  async initialize(loadSource) {
    if (this.allowImport) {
      for (const statement of schema) await this.pool.query(statement)
    }
    const [rows] = await this.pool.query('SELECT id FROM josepp_board WHERE id = 1')
      .catch(error => {
        if (error.code !== 'ER_NO_SUCH_TABLE') throw error
        throw new Error('La base JOSEPP no está preparada. Configura el destino y habilita SALON_MYSQL_IMPORT=1 para el primer inicio.')
      })
    if (!rows.length) {
      if (!this.allowImport) throw new Error('La base JOSEPP está vacía. Habilita SALON_MYSQL_IMPORT=1 solo para una importación intencional.')
      const {board, tickets: {tickets, ...metadata}} = await loadSource()
      await this.withTransaction(async connection => {
        const [[state]] = await connection.query(`SELECT
          EXISTS(SELECT 1 FROM josepp_ticket_state) AS metadata,
          EXISTS(SELECT 1 FROM josepp_ticket_lines) AS ticket_rows`)
        if (Number(state.metadata) || Number(state.ticket_rows)) throw new Error('Datos MySQL incompletos. Revisa el destino antes de importar.')
        await connection.execute('INSERT INTO josepp_board VALUES (1, ?, ?)', [board.version, JSON.stringify(board)])
        await connection.execute('INSERT INTO josepp_ticket_state VALUES (1, 0, ?)', [JSON.stringify(metadata)])
        for (const line of tickets) {
          await connection.execute('INSERT INTO josepp_ticket_lines (id, payload) VALUES (?, ?)', [line.id, JSON.stringify(line)])
        }
      })
    }
    const snapshot = await this.backup()
    this.generation = BigInt(snapshot.generation)
    return snapshot
  }

  async saveBoard(board, previousVersion) {
    const [result] = await this.pool.execute('UPDATE josepp_board SET version = ?, payload = ? WHERE id = 1 AND version = ?',
      [board.version, JSON.stringify(board), previousVersion])
    if (result.affectedRows !== 1) throw new Error('El tablero cambió en otro proceso. Reinicia la instancia de JOSEPP.')
  }

  async saveTickets(next, previous) {
    const {tickets, ...metadata} = next
    const previousLines = new Map(previous.tickets.map(line => [line.id, line]))
    await this.withTransaction(async connection => {
      const [result] = await connection.execute(
        'UPDATE josepp_ticket_state SET generation = generation + 1, payload = ? WHERE id = 1 AND generation = ?',
        [JSON.stringify(metadata), this.generation.toString()])
      if (result.affectedRows !== 1) throw new Error('Los tickets cambiaron en otro proceso. Reinicia la instancia de JOSEPP.')
      for (const line of tickets) {
        const payload = JSON.stringify(line)
        if (payload !== JSON.stringify(previousLines.get(line.id))) {
          await connection.execute(`INSERT INTO josepp_ticket_lines (id, payload) VALUES (?, ?)
            ON DUPLICATE KEY UPDATE payload = ?`, [line.id, payload, payload])
        }
        previousLines.delete(line.id)
      }
      for (const id of previousLines.keys()) await connection.execute('DELETE FROM josepp_ticket_lines WHERE id = ?', [id])
    })
    this.generation++
  }

  backup() {
    return this.withTransaction(async connection => {
      const [[board]] = await connection.query('SELECT payload FROM josepp_board WHERE id = 1')
      const [[state]] = await connection.query('SELECT generation, payload FROM josepp_ticket_state WHERE id = 1')
      if (!board || !state) throw new Error('Datos MySQL incompletos.')
      const [lines] = await connection.query('SELECT payload FROM josepp_ticket_lines ORDER BY position')
      return {
        board: JSON.parse(board.payload),
        tickets: {...JSON.parse(state.payload), tickets: lines.map(line => JSON.parse(line.payload))},
        generation: state.generation
      }
    }, true)
  }

  async checkConnection() {
    await this.pool.query({sql: 'SELECT 1', timeout: 2500})
  }

  close() {
    return this.pool.end()
  }
}
