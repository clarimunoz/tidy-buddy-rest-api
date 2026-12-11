import { z } from 'zod'

function mapZodIssuesToDetails(issues) {
  const details = []

  for (const issue of issues) {
    if (issue.code === 'unrecognized_keys') {
      for (const key of issue.keys) {
        details.push({ field: key, issue: 'Field is not allowed.' })
      }
      continue
    }

    const field = issue.path.length > 0 ? issue.path.join('.') : 'body'
    details.push({ field, issue: issue.message })
  }

  return details
}

const registerSchema = z.strictObject({
  email: z.email({ error: 'Email must be a valid email address.' }),
  password: z
    .string({ error: 'Password is required' })
    .min(8, { error: 'Password must be at least 8 characters.' }),
})

const loginSchema = z.strictObject({
  email: z.email({ error: 'Email must be a valid email address.' }),
  password: z
    .string({ error: 'Password is required' })
    .min(1, { error: 'Password is required.' }),
})

const refreshSchema = z.strictObject({
  refresh_token: z
    .string({ error: 'Refresh token is required.' })
    .min(1, { error: 'Refresh token is required.' }),
})

const logoutSchema = z.strictObject({
  refresh_token: z
    .string({ error: 'Refresh token is required.' })
    .min(1, { error: 'Refresh token is required.' }),
})

function validateWithSchema(payload, schema) {
  const result = schema.safeParse(payload)

  if (result.success) {
    return []
  }

  return mapZodIssuesToDetails(result.error.issues)
}

export function validateRegister(payload) {
  return validateWithSchema(payload, registerSchema)
}

export function validateLogin(payload) {
  return validateWithSchema(payload, loginSchema)
}

export function validateRefresh(payload) {
  return validateWithSchema(payload, refreshSchema)
}

export function validateLogout(payload) {
  return validateWithSchema(payload, logoutSchema)
}
