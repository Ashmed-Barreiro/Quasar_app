import { eq } from 'drizzle-orm'
import { db } from '../../db/index'
import { users } from '../../db/schema'
import { registerSchema } from '../../../shared/schemas/auth'
import { createMobileToken } from '../../utils/mobile-auth'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    console.log('BODY REGISTER:', body)

    const parsed = registerSchema.parse(body)
    console.log('PARSED REGISTER:', parsed)

    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, parsed.email))
      .limit(1)

    console.log('EXISTING USER:', existing)

    const createdUsers = await db
      .insert(users)
      .values({
        name: parsed.name,
        email: parsed.email,
        passwordHash: await hashPassword(parsed.password)
      })
      .returning()

    console.log('CREATED USERS:', createdUsers)

    const createdUser = createdUsers[0]

    if (!createdUser) {
      throw createError({
        statusCode: 500,
        statusMessage: 'No se pudo crear el usuario'
      })
    }

    const token = await createMobileToken(createdUser.id)
    console.log('TOKEN CREATED:', token)

    return {
      token,
      user: {
        id: createdUser.id,
        name: createdUser.name,
        email: createdUser.email
      }
    }
  } catch (error) {
    console.error('REGISTER MOBILE ERROR:', error)
    throw error
  }
})