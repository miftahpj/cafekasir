import { useDB } from '~/server/db'
import { menus } from '~/server/db/schema'

interface CreateMenuBody {
  name:        string
  category:    string
  price:       number | string
  description?: string
  isAvailable?: boolean
}

// POST /api/admin/menus
export default defineEventHandler(async (event) => {
  const body = await readBody<CreateMenuBody>(event)
  const { name, category, price, description, isAvailable } = body ?? {}

  // Validasi
  if (!name?.trim())
    throw createError({ statusCode: 400, statusMessage: 'Nama menu wajib diisi.' })
  if (!['food', 'drink'].includes(category))
    throw createError({ statusCode: 400, statusMessage: 'Kategori harus "food" atau "drink".' })
  if (!price || Number(price) <= 0)
    throw createError({ statusCode: 400, statusMessage: 'Harga harus lebih dari 0.' })

  const db = useDB()

  const [created] = await db
    .insert(menus)
    .values({
      name:        name.trim(),
      category,
      price:       String(Number(price)),
      description: description?.trim() || null,
      isAvailable: isAvailable ?? true,
    })
    .returning()

  return { ok: true, menu: created }
})
