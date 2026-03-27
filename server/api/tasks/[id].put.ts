import { and, eq } from 'drizzle-orm'
import { db } from '../../db/index'
import { tasks } from '../../db/schema'
import { taskSchema } from '../../../shared/schemas/task'

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)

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

  const [updatedTask] = await db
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

  return updatedTask
})
