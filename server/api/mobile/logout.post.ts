import { getBearerToken, clearMobileToken } from '../../utils/mobile-auth'

export default defineEventHandler(async (event) => {
  const token = getBearerToken(event)

  if (token) {
    await clearMobileToken(token)
  }

  return { ok: true }
})
