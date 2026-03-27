import { eq } from 'drizzle-orm'
import { createError } from 'h3'
import { db } from '../../db/index'
import { users } from '../../db/schema'
import { loginSchema } from '../../../shared/schemas/auth'
import { createMobileToken } from '../../utils/mobile-auth'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    console.log('BODY LOGIN MOBILE:', body)

    const parsed = loginSchema.parse(body)
    console.log('PARSED LOGIN MOBILE:', parsed)

    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, parsed.email))
      .limit(1)

    console.log('ROWS USER LOGIN:', rows)

    const user = rows[0]

    if (!user || !user.passwordHash) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Credenciales incorrectas'
      })
    }

    const isValid = await verifyPassword(user.passwordHash, parsed.password)
    console.log('PASSWORD OK:', isValid)

    if (!isValid) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Credenciales incorrectas'
      })
    }

    const token = await createMobileToken(user.id)
    console.log('TOKEN LOGIN CREADO:', token)

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    }
  } catch (error) {
    console.error('LOGIN MOBILE ERROR:', error)
    throw error
  }
})