import {
  defineEventHandler,
  getHeader,
  getMethod,
  getRequestURL,
  setHeader
} from 'h3'

export default defineEventHandler((event) => {
  const path = getRequestURL(event).pathname

  if (!path.startsWith('/api/mobile')) {
    return
  }

  const origin = getHeader(event, 'origin') || ''

  const allowedOrigins = [
    'http://localhost',
    'capacitor://localhost',
    'http://10.0.2.2',
    'http://10.0.2.2:9000'
  ]

  if (allowedOrigins.includes(origin)) {
    setHeader(event, 'Access-Control-Allow-Origin', origin)
  } else {
    setHeader(event, 'Access-Control-Allow-Origin', '*')
  }

  setHeader(event, 'Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  setHeader(event, 'Access-Control-Allow-Headers', 'Content-Type, Authorization')
  setHeader(event, 'Access-Control-Allow-Credentials', 'true')

  if (getMethod(event) === 'OPTIONS') {
    event.node.res.statusCode = 204
    event.node.res.end()
  }
})