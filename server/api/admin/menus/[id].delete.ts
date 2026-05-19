import { eq, inArray } from 'drizzle-orm'
import { useDB } from '~/server/db'
import { menus } from '~/server/db/schema'

// DELETE /api/admin/menus/:id
// Body opsional: { ids: number[] } untuk bulk delete
export default defineEventHandler(async (event) => {
  const id   = Number(getRouterParam(event, 'id'))
  const body = await readBody<{ ids?: number[] }>(event).catch(() => ({}))

  const db = useDB()

  // Bulk delete via body.ids
  if (body?.ids?.length) {
    const validIds = body.ids.filter((i) => Number.isInteger(i) && i > 0)
    if (!validIds.length)
      throw createError({ statusCode: 400, statusMessage: 'IDs tidak valid.' })

    const deleted = await db
      .delete(menus)
      .where(inArray(menus.id, validIds))
      .returning({ id: menus.id })

    return { ok: true, deleted: deleted.length }
  }

  // Single delete via URL param
  if (!id || isNaN(id))
    throw createError({ statusCode: 400, statusMessage: 'ID menu tidak valid.' })

  const [deleted] = await db
    .delete(menus)
    .where(eq(menus.id, id))
    .returning({ id: menus.id })

  if (!deleted)
    throw createError({ statusCode: 404, statusMessage: 'Menu tidak ditemukan.' })

  return { ok: true, deleted: 1 }
})
