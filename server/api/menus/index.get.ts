import { asc } from 'drizzle-orm'
import { useDB } from '~/server/db'
import { menus } from '~/server/db/schema'

export default defineEventHandler(async (event) => {
  const db    = useDB()
  const query = getQuery(event)

  // ?all=true → kembalikan semua menu (untuk admin panel)
  // default   → hanya menu yang tersedia (untuk halaman kasir)
  const user = event.context.user as { role?: string } | undefined
  const showAll = query.all === 'true' && user?.role === 'admin'

  const result = showAll
    ? await db.select().from(menus).orderBy(asc(menus.category), asc(menus.name))
    : await db.select().from(menus)
        .where((await import('drizzle-orm')).eq(menus.isAvailable, true))
        .orderBy(asc(menus.category), asc(menus.name))

  return result
})
