import jwt from 'jsonwebtoken'

export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  const token  = getCookie(event, 'auth_token')

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret) as {
      id: number
      username: string
      role: string
    }
    return { user: { id: payload.id, username: payload.username, role: payload.role } }
  } catch {
    throw createError({ statusCode: 401, statusMessage: 'Token tidak valid atau kadaluarsa.' })
  }
})
