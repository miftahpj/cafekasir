import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { eq } from 'drizzle-orm'
import { useDB } from '~/server/db'
import { users } from '~/server/db/schema'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { username, password } = body ?? {}

  if (!username?.trim() || !password?.trim()) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Username dan password wajib diisi.',
    })
  }

  const config = useRuntimeConfig()
  const db     = useDB()

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.username, username.trim()))
    .limit(1)

  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Username atau password salah.' })
  }

  const isValid = await bcrypt.compare(password, user.password)
  if (!isValid) {
    throw createError({ statusCode: 401, statusMessage: 'Username atau password salah.' })
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    config.jwtSecret,
    { expiresIn: '8h' },
  )

  setCookie(event, 'auth_token', token, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge:   60 * 60 * 8,
    path:     '/',
  })

  return {
    ok:   true,
    user: { id: user.id, username: user.username, role: user.role },
  }
})
