import { and, eq } from 'drizzle-orm'
import { db } from '../../../db/index'
import { tasks } from '../../../db/schema'
import { taskSchema } from '../../../../shared/schemas/task'
import { requireMobileUser } from '../../../utils/mobile-auth'

export default defineEventHandler(async (event) => {
  const { user } = await requireMobileUser(event)
  const id = Number(getRouterParam(event, 'id'))

  if (!Number.isInteger(id)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'ID no válido'
    })
  }

  const body = await readBody(event)
  const parsed = taskSchema.parse(body)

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

  const rows = await db
    .update(tasks)
    .set({
      title: parsed.title,
      description: parsed.description || null,
      completed: parsed.completed ?? false
    })
    .where(and(
      eq(tasks.id, id),
      eq(tasks.userId, Number(user.id))
    ))
    .returning()

  const updatedTask = rows[0]

  if (!updatedTask) {
    throw createError({
      statusCode: 500,
      statusMessage: 'No se pudo actualizar la task'
    })
  }

  return updatedTask
})
