import jwt from 'jsonwebtoken'

// Route API yang butuh autentikasi (semua user login)
const PROTECTED = ['/api/menus', '/api/transactions']
// Route API yang butuh role admin
const ADMIN_ONLY = ['/api/admin']

export default defineEventHandler((event) => {
  const path = getRequestURL(event).pathname

  const needsAuth  = PROTECTED.some((p) => path.startsWith(p)) || ADMIN_ONLY.some((p) => path.startsWith(p))
  if (!needsAuth) return

  const config = useRuntimeConfig()
  const token  = getCookie(event, 'auth_token')

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized: Token tidak ditemukan.' })
  }

  let payload: { id: number; username: string; role: string }
  try {
    payload = jwt.verify(token, config.jwtSecret) as typeof payload
    event.context.user = payload
  } catch {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized: Token tidak valid atau kadaluarsa.' })
  }

  // Cek akses admin
  const needsAdmin = ADMIN_ONLY.some((p) => path.startsWith(p))
  if (needsAdmin && payload.role !== 'admin') {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden: Hanya admin yang dapat mengakses endpoint ini.' })
  }
})
