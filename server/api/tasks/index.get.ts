import { desc, eq } from 'drizzle-orm'
import { db } from '../../db/index'
import { tasks } from '../../db/schema'

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)

  return await db
    .select()
    .from(tasks)
    .where(eq(tasks.userId, Number(user.id)))
    .orderBy(desc(tasks.createdAt))
})
