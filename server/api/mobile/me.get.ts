import { requireMobileUser } from '../../utils/mobile-auth'

export default defineEventHandler(async (event) => {
  const { user } = await requireMobileUser(event)

  return { user }
})
