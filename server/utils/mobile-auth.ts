import type { H3Event } from 'h3'
import { createError, getHeader } from 'h3'
import { eq } from 'drizzle-orm'
import { randomBytes } from 'node:crypto'
import { db } from '../db/index'
import { mobileTokens, users } from '../db/schema'

export function getBearerToken(event: H3Event) {
  const authorization = getHeader(event, 'authorization')

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return null
  }

  return authorization.slice(7).trim()
}

export async function createMobileToken(userId: number) {
  const token = randomBytes(32).toString('hex')

  const rows = await db
    .insert(mobileTokens)
    .values({
      token,
      userId
    })
    .returning()

  const savedToken = rows[0]

  if (!savedToken) {
    throw createError({
      statusCode: 500,
      statusMessage: 'No se pudo crear la sesión móvil'
    })
  }

  return token
}

export async function requireMobileUser(event: H3Event) {
  const token = getBearerToken(event)

  console.log('TOKEN RECIBIDO EN REQUIRE MOBILE USER:', token)

  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Falta el token de autorización'
    })
  }

  const rows = await db
    .select({
      userId: users.id,
      name: users.name,
      email: users.email,
      tokenId: mobileTokens.id,
      token: mobileTokens.token
    })
    .from(mobileTokens)
    .innerJoin(users, eq(mobileTokens.userId, users.id))
    .where(eq(mobileTokens.token, token))
    .limit(1)

  console.log('ROWS TOKEN EN BD:', rows)

  const session = rows[0]

  if (!session) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Sesión móvil no válida'
    })
  }

  return {
    token,
    tokenId: session.tokenId,
    user: {
      id: session.userId,
      name: session.name,
      email: session.email
    }
  }
}

export async function clearMobileToken(token: string) {
  await db
    .delete(mobileTokens)
    .where(eq(mobileTokens.token, token))
}

export async function clearMobileTokensForUser(userId: number) {
  await db
    .delete(mobileTokens)
    .where(eq(mobileTokens.userId, userId))
}