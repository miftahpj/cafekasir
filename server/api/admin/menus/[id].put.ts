import { eq } from 'drizzle-orm'
import { useDB } from '~/server/db'
import { menus } from '~/server/db/schema'

interface UpdateMenuBody {
  name?:        string
  category?:    string
  price?:       number | string
  description?: string | null
  isAvailable?: boolean
}

// PUT /api/admin/menus/:id
export default defineEventHandler(async (event) => {
  const id   = Number(getRouterParam(event, 'id'))
  const body = await readBody<UpdateMenuBody>(event)

  if (!id || isNaN(id))
    throw createError({ statusCode: 400, statusMessage: 'ID menu tidak valid.' })

  const updates: Record<string, unknown> = {}

  if (body.name !== undefined) {
    if (!body.name.trim())
      throw createError({ statusCode: 400, statusMessage: 'Nama menu tidak boleh kosong.' })
    updates.name = body.name.trim()
  }

  if (body.category !== undefined) {
    if (!['food', 'drink'].includes(body.category))
      throw createError({ statusCode: 400, statusMessage: 'Kategori harus "food" atau "drink".' })
    updates.category = body.category
  }

  if (body.price !== undefined) {
    if (Number(body.price) <= 0)
      throw createError({ statusCode: 400, statusMessage: 'Harga harus lebih dari 0.' })
    updates.price = String(Number(body.price))
  }

  if (body.description !== undefined) updates.description = body.description?.trim() || null
  if (body.isAvailable !== undefined) updates.isAvailable = body.isAvailable

  if (!Object.keys(updates).length)
    throw createError({ statusCode: 400, statusMessage: 'Tidak ada data yang diupdate.' })

  const db = useDB()

  const [updated] = await db
    .update(menus)
    .set(updates)
    .where(eq(menus.id, id))
    .returning()

  if (!updated)
    throw createError({ statusCode: 404, statusMessage: 'Menu tidak ditemukan.' })

  return { ok: true, menu: updated }
})
