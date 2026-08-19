import 'dotenv/config'
import { serve } from '@hono/node-server'
import { createApp } from './app'
import { env } from './config/env'
import { db } from './db'
import { networkInterfaces } from 'node:os'

function getLocalIP(): string {
  for (const iface of Object.values(networkInterfaces())) {
    if (!iface) continue
    for (const addr of iface) {
      if (addr.family === 'IPv4' && !addr.internal) return addr.address
    }
  }
  return '127.0.0.1'
}

async function checkDbReady() {
  try {
    await db.run("SELECT 1")
    console.log('  Database:  ready')
  } catch (e) {
    console.error('Database not found or inaccessible:', e instanceof Error ? e.message : String(e))
    console.error('Run: npx tsx src/db/migrate.ts')
    process.exit(1)
  }
}

const app = createApp()
const localIP = getLocalIP()

checkDbReady().then(() => {
  serve(
    {
      fetch: app.fetch,
      port: env.port,
      hostname: '0.0.0.0',
    },
    (info) => {
      console.log(`\n  API running:`)
      console.log(`    Local:   http://localhost:${info.port}`)
      console.log(`    Network: http://${localIP}:${info.port}\n`)
    },
  )
})
