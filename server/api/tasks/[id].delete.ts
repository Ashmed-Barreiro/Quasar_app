import { and, eq } from 'drizzle-orm'
import { db } from '../../db/index'
import { tasks } from '../../db/schema'

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)

  const id = Number(getRouterParam(event, 'id'))

  if (!Number.isInteger(id)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'ID no válido'
    })
  }

  const [existingTask] = await db
    .select()
    .from(tasks)
    .where(and(
      eq(tasks.id, id),
      eq(tasks.userId, Number(user.id))
    ))
    .limit(1)

  if (!existingTask) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Task no encontrada'
    })
  }

  await db
    .delete(tasks)
    .where(and(
      eq(tasks.id, id),
      eq(tasks.userId, Number(user.id))
    ))

  return { ok: true }
})
