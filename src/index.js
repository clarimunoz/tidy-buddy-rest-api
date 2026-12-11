import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { rateLimiter } from 'hono-rate-limiter'
import projects from './routes/projects'
import auth from './routes/auth'
import tasks from './routes/tasks'
import { authenticate } from './middleware/authenticate'
import { isApiError } from './utilis/errors'
import { sendError } from './utilis/response'
import progress from './routes/progress'

const app = new Hono()
const api = new Hono()

app.use('*', async (c, next) => {
  c.set('traceId', crypto.randomUUID())
  await next()
})

app.use(
  rateLimiter({
    binding: (c) => c.env.AUTH_LIMITER,
    keyGenerator: (c) => c.req.header('cf-connecting-ip') ?? '',
    message: (c) => {
      return {
        error: {
          code: 'TOO_MANY_REQUESTS',
          message: 'Too many requests, please try again later.',
          details: [],
          trace_id: c.get('traceId'),
        },
      }
    },
  }),
)

app.use(
  '/api/*',
  cors({
    origin: (origin, c) => {
      const allowed =
        c.env.ALLOWED_ORIGINS?.split(',').map((o) => o.trim()) ?? []
      return allowed.includes(origin) ? origin : null
    },
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }),
)
api.route('/auth', auth)

api.use('*', authenticate)
api.route('/progress', progress)
api.route('/projects', projects)
api.route('/tasks', tasks)

app.route('/api', api)

app.notFound((c) => {
  return sendError(c, 404, 'NOT FOUND', 'Route not found')
})

app.onError((error, c) => {
  if (isApiError(error)) {
    return sendError(c, error.status, error.code, error.message, error.details)
  }

  console.error('Unhandled error:', error)
  return sendError(
    c,
    500,
    'INTERNAL_SERVER_ERROR',
    'An unexpected server error occurred.',
  )
})

export default app
