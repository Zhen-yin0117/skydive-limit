import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createApp } from './worker/api.ts'

const here = name => new URL(name, import.meta.url)
const game = createApp(readFileSync(here('worker/game.html'), 'utf8'))

// Provide the small subset of D1 used by the leaderboard against local SQLite.
function database(path) {
  const db = new DatabaseSync(path)
  const migrations = readdirSync(here('db/')).filter(f => f.endsWith('.sql')).sort()
  const applied = db.prepare('PRAGMA user_version').get().user_version
  for (const [i, name] of migrations.entries()) {
    if (i < applied) continue
    const sql = readFileSync(here('db/' + name), 'utf8')
    db.exec('BEGIN;\n' + sql + '\nPRAGMA user_version = ' + (i+1) + '; COMMIT;')
  }
  return {
    prepare(sql) {
      const stmt = db.prepare(sql)
      return {bind: (...args) => ({
        first: () => stmt.get(...args),
        all: () => ({results: stmt.all(...args)}),
        run: () => ({meta: stmt.run(...args)})
      })}
    },
    batch(statements) {
      db.exec('BEGIN IMMEDIATE')
      try {
        const result = statements.map(stmt => stmt.run())
        db.exec('COMMIT')
        return result
      } catch (err) {
        db.exec('ROLLBACK')
        throw err
      }
    },
    close: () => db.close()
  }
}

export function makeServer(dbPath = ':memory:') {
  const DB = database(dbPath)
  const server = createServer(async (req, res) => {
    try {
      if (!['GET', 'POST'].includes(req.method)) return res.writeHead(405).end()
      const chunks = []
      let size = 0
      for await (const piece of req) {
        if ((size += piece.length) > 600000) return res.writeHead(413).end()
        chunks.push(piece)
      }
      const base = process.env.PUBLIC_ORIGIN || 'http://' + req.headers.host
      const request = new Request(base + req.url, {
        method: req.method, headers: req.headers,
        body: req.method === 'POST' ? Buffer.concat(chunks) : undefined
      })
      const response = await game.fetch(request, {DB})
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(Buffer.from(await response.arrayBuffer()))
    } catch (err) {
      console.error(err.message)
      res.writeHead(500).end()
    }
  })
  server.on('close', DB.close)
  return server
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(here('.data/'), {recursive: true})
  const port = Number(process.env.PORT || 8787)
  makeServer(fileURLToPath(here('.data/scores.sqlite'))).listen(port, '127.0.0.1', () => {
    console.log('Skydive Limit  http://127.0.0.1:' + port)
  })
}
