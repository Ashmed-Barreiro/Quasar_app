import { defineBoot } from '#q-app/wrappers'
import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://10.0.2.2:3000/api/mobile'

const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mobile_auth_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  console.log('TOKEN ENVIADO:', token)
  console.log('URL REQUEST:', `${config.baseURL}${config.url}`)

  return config
})

export default defineBoot(({ app }) => {
  app.config.globalProperties.$axios = axios
  app.config.globalProperties.$api = api
})

export { api, baseURL }