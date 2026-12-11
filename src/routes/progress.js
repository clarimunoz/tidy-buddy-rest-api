import { Hono } from 'hono'
import { z } from 'zod'
import { getDb } from '../data/db.js'
import { getProgress, saveProgress } from '../data/progress.repository.js'
import { parseJsonBody } from '../utilis/body.js'
import { ApiError } from '../utilis/errors.js'
import { sendResource } from '../utilis/response.js'

function uniqueIdList(maxItems) {
  return z
    .array(z.string().trim().min(1).max(100))
    .max(maxItems)
    .refine((ids) => new Set(ids).size === ids.length, {
      error: 'IDs must not contain duplicates.',
    })
}

const progressSchema = z.strictObject({
  selectedRoomIds: uniqueIdList(5),
  completedTaskIds: uniqueIdList(100),
})

const progress = new Hono()

progress.get('/', async (c) => {
  const userId = c.get('user').sub
  const db = getDb(c.env.DB)
  const data = await getProgress(db, userId)

  return sendResource(c, data)
})

progress.put('/', async (c) => {
  const payload = await parseJsonBody(c)
  const result = progressSchema.safeParse(payload)

  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.length ? issue.path.join('.') : 'body',
      issue: issue.message,
    }))

    throw new ApiError(
      422,
      'VALIDATION_ERROR',
      'Some fields are invalid.',
      details,
    )
  }

  const userId = c.get('user').sub
  const db = getDb(c.env.DB)
  const data = await saveProgress(db, userId, result.data)

  return sendResource(c, data)
})

export default progress
