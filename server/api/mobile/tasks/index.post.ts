import { db } from '../../../db/index'
import { tasks } from '../../../db/schema'
import { taskSchema } from '../../../../shared/schemas/task'
import { requireMobileUser } from '../../../utils/mobile-auth'

export default defineEventHandler(async (event) => {
  const { user } = await requireMobileUser(event)
  const body = await readBody(event)
  const parsed = taskSchema.parse(body)

  const rows = await db
    .insert(tasks)
    .values({
      title: parsed.title,
      description: parsed.description || null,
      completed: parsed.completed ?? false,
      userId: Number(user.id)
    })
    .returning()

  const createdTask = rows[0]

  if (!createdTask) {
    throw createError({
      statusCode: 500,
      statusMessage: 'No se pudo crear la task'
    })
  }

  return createdTask
})
