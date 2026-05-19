import { eq, desc } from 'drizzle-orm'
import { useDB } from '~/server/db'
import { transactions, transactionDetails } from '~/server/db/schema'

export default defineEventHandler(async (event) => {
  const db    = useDB()
  const query = getQuery(event)

  const limit  = Math.min(Number(query.limit)  || 50, 100)
  const offset = Math.max(Number(query.offset) || 0, 0)

  // Ambil daftar transaksi terbaru
  const trxList = await db
    .select()
    .from(transactions)
    .orderBy(desc(transactions.createdAt))
    .limit(limit)
    .offset(offset)

  if (!trxList.length) return []

  // Ambil semua detail untuk transaksi yang diambil
  const trxIds = trxList.map((t) => t.id)

  const allDetails = await db
    .select()
    .from(transactionDetails)
    .where(
      trxIds.length === 1
        ? eq(transactionDetails.transactionId, trxIds[0])
        : undefined,
    )

  // Jika banyak transaksi, ambil detail per-batch
  let detailsMap: Record<number, typeof transactionDetails.$inferSelect[]> = {}

  if (trxIds.length > 1) {
    // Ambil semua detail lalu group secara manual (Neon HTTP tidak support IN yang complex)
    const allDets = await Promise.all(
      trxIds.map((id) =>
        db
          .select()
          .from(transactionDetails)
          .where(eq(transactionDetails.transactionId, id)),
      ),
    )
    trxIds.forEach((id, idx) => {
      detailsMap[id] = allDets[idx]
    })
  } else {
    detailsMap[trxIds[0]] = allDetails
  }

  return trxList.map((trx) => ({
    ...trx,
    details: detailsMap[trx.id] ?? [],
  }))
})
