import { db } from '../../db/index'
import { tasks } from '../../db/schema'
import { taskSchema } from '../../../shared/schemas/task'

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)

  const body = await readBody(event)
  const parsed = taskSchema.parse(body)

  const [createdTask] = await db
    .insert(tasks)
    .values({
      title: parsed.title,
      description: parsed.description || null,
      completed: parsed.completed ?? false,
      userId: Number(user.id)
    })
    .returning()

  return createdTask
})
