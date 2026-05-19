import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema'

let _db: ReturnType<typeof drizzle<typeof schema>> | null = null

export function useDB() {
  if (_db) return _db

  const config = useRuntimeConfig()
  if (!config.databaseUrl) {
    throw new Error(
      '[cafe-pos] DATABASE_URL tidak ditemukan. Pastikan file .env sudah dikonfigurasi.',
    )
  }

  const sql = neon(config.databaseUrl)
  _db = drizzle(sql, { schema })
  return _db
}
