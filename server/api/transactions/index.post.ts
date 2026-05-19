import { eq, max } from 'drizzle-orm'
import { useDB } from '~/server/db'
import { transactions, transactionDetails } from '~/server/db/schema'

interface CartItem {
  menuId:    number
  menuName:  string
  quantity:  number
  unitPrice: number
}

interface CheckoutBody {
  buyerName: string
  items:     CartItem[]
}

export default defineEventHandler(async (event) => {
  const body = await readBody<CheckoutBody>(event)
  const { buyerName, items } = body ?? {}
  const user = event.context.user as { id: number; username: string; role: string } | undefined

  // Validasi input
  if (!buyerName?.trim()) {
    throw createError({ statusCode: 400, statusMessage: 'Nama pembeli wajib diisi.' })
  }
  if (!items?.length) {
    throw createError({ statusCode: 400, statusMessage: 'Keranjang belanja kosong.' })
  }
  for (const item of items) {
    if (!item.menuId || !item.menuName || item.quantity < 1 || item.unitPrice < 0) {
      throw createError({ statusCode: 400, statusMessage: 'Data item tidak valid.' })
    }
  }

  const db = useDB()

  // Tanggal hari ini dalam format YYYY-MM-DD (timezone Asia/Jakarta)
  const now   = new Date()
  const today = new Date(now.getTime() + 7 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0]

  // ── 1. Logika No. Antrian (reset tiap hari) ──────────────────────────────
  const [maxRow] = await db
    .select({ maxNo: max(transactions.noAntrian) })
    .from(transactions)
    .where(eq(transactions.tanggalAntrian, today))

  const noAntrian = (maxRow?.maxNo ?? 0) + 1

  // ── 2. Hitung total harga ─────────────────────────────────────────────────
  const totalPrice = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  )

  // ── 3. Insert transaksi ───────────────────────────────────────────────────
  let savedTransaction: typeof transactions.$inferSelect

  try {
    const [trx] = await db
      .insert(transactions)
      .values({
        noAntrian,
        tanggalAntrian: today,
        buyerName:      buyerName.trim(),
        totalPrice:     String(totalPrice),
        cashierId:      user?.id ?? null,
      })
      .returning()

    savedTransaction = trx

    // ── 4. Insert detail items ────────────────────────────────────────────
    await db.insert(transactionDetails).values(
      items.map((item) => ({
        transactionId: trx.id,
        menuId:        item.menuId,
        menuName:      item.menuName,
        quantity:      item.quantity,
        unitPrice:     String(item.unitPrice),
        subtotal:      String(item.quantity * item.unitPrice),
      })),
    )
  } catch (err) {
    console.error('[Checkout Error]', err)
    throw createError({ statusCode: 500, statusMessage: 'Gagal menyimpan transaksi. Coba lagi.' })
  }

  return {
    ok: true,
    transaction: {
      id:        savedTransaction!.id,
      noAntrian,
      tanggal:   today,
      buyerName: buyerName.trim(),
      totalPrice,
      cashier:   user?.username ?? 'unknown',
      items,
    },
  }
})
