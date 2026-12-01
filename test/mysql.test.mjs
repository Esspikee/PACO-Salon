import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp, readFile, readdir, rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {SalonDatabase, readSalonDatabase} from '../salon-database.mjs'
import {createSalonServer} from '../server.mjs'

test('imports SQLite to MySQL, saves changes, backs up, and restarts without reimporting', {
  skip: process.env.SALON_TEST_MYSQL !== '1'
}, async t => {
  // The connection must point to a new, disposable MySQL test database.
  const dataDirectory = await mkdtemp(path.join(os.tmpdir(), 'josepp-mysql-test-'))
  t.after(() => rm(dataDirectory, {recursive: true, force: true}))
  const board = {format: 'salon-queue', schema: 1, version: 9,
    workers: [{id: 'ana', name: 'Ana', specialty: 'ESTILISTA', active: true}]}
  const line = {id: 'original-line', ticketGroupId: 'original-group', ticketNumber: 48,
    customerName: 'Cliente de prueba', workerName: 'Ana', serviceName: 'CORTE', amount: 20000, ticketStatus: 'open'}
  const tickets = {tickets: [line], nextTicketNumber: 49, settings: {'salon-service-prices-v1': '{"CORTE":20000}'},
    revisions: {'group:original-group': 2}, recentOperations: ['operation-before-migration']}
  const source = new SalonDatabase(dataDirectory)
  await source.initialize(() => ({board, tickets}))
  const options = {dbEngine: 'mysql', dataDirectory, backupSources: false}
  const launch = async (allowImport, overrides = {}) => {
    const {server} = await createSalonServer({...options, ...overrides,
      mysqlEnv: {...process.env, SALON_MYSQL_IMPORT: allowImport, ...overrides.mysqlEnv}})
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
    const url = 'http://127.0.0.1:' + server.address().port
    return {
      read: route => fetch(url + route).then(response => response.json()),
      post: (route, body) => fetch(url + route, {method: 'POST',
        headers: {'content-type': 'application/json'}, body: JSON.stringify(body)}),
      close: () => new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
    }
  }

  await assert.rejects(launch('0'), /no está preparada/)
  let app = await launch('1')
  let backupSource
  try {
    assert.deepEqual(await app.read('/ticket-state'), tickets)
    assert.equal((await app.read('/board')).version, 9)
    const changed = await app.post('/actions', {action: 'delete', version: 9, worker_id: 'ana'})
    assert.equal(changed.status, 200)
    const response = await app.post('/ticket-state', {action: 'changes', deleteIds: [line.id],
      upsert: [{...line, id: 'new-line', ticketGroupId: 'new-group', amount: 35000}], settings: {}})
    assert.equal(response.status, 200)
    assert.equal((await response.json()).nextTicketNumber, 50)
    assert.equal((await app.post('/backup', {})).status, 200)
    const backups = path.join(dataDirectory, 'backups')
    const copies = await Promise.all((await readdir(backups)).map(async folder => ({
      directory: path.join(backups, folder),
      manifest: JSON.parse(await readFile(path.join(backups, folder, 'manifest.json'), 'utf8')),
      data: JSON.parse(await readFile(path.join(backups, folder, 'tickets.json'), 'utf8'))
    })))
    backupSource = copies.find(copy => copy.manifest.database === 'mysql' && copy.data.tickets[0]?.id === 'new-line')
    assert.ok(backupSource)
  } finally {
    await app.close()
  }
  app = await launch('0')
  try {
    const saved = await app.read('/ticket-state')
    assert.deepEqual(saved.tickets.map(item => item.id), ['new-line'])
    assert.equal(saved.tickets[0].amount, 35000)
    assert.equal(saved.nextTicketNumber, 50)
    assert.equal((await app.read('/board')).version, 10)
    assert.deepEqual(readSalonDatabase(source.filename).tickets, tickets)
  } finally {
    await app.close()
  }
  const restoreDatabase = process.env.SALON_MYSQL_RESTORE_DATABASE
  if (restoreDatabase) {
    assert.notEqual(restoreDatabase, process.env.SALON_MYSQL_DATABASE)
    const restored = await launch('1', {dataDirectory: backupSource.directory,
      backupsDirectory: path.join(dataDirectory, 'restore-check'), mysqlEnv: {SALON_MYSQL_DATABASE: restoreDatabase}})
    try {
      assert.deepEqual(await restored.read('/ticket-state'), backupSource.data)
      assert.equal((await restored.read('/board')).version, 10)
      assert.equal((await restored.read('/health')).ok, true)
    } finally {
      await restored.close()
    }
  }
})
