import { asc } from 'drizzle-orm'
import { useDB } from '~/server/db'
import { menus } from '~/server/db/schema'

// GET /api/admin/menus — semua menu (termasuk yang tidak tersedia)
export default defineEventHandler(async () => {
  const db = useDB()
  return db.select().from(menus).orderBy(asc(menus.category), asc(menus.name))
})
