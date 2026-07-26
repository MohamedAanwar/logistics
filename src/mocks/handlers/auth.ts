import { http } from 'msw'
import { db } from '../db'
import {
  API,
  errorResponse,
  issueToken,
  latency,
  okWithMessage,
  validationError,
  withAuth,
} from '../utils'

interface LoginBody {
  email?: string
  password?: string
}

export const authHandlers = [
  http.post(`${API}/auth/login`, async ({ request }) => {
    await latency()

    const { email = '', password = '' } = (await request.json()) as LoginBody

    const fields: Record<string, string> = {}
    if (!email.trim()) fields.email = 'Email is required.'
    if (!password) fields.password = 'Password is required.'
    if (Object.keys(fields).length > 0) return validationError(fields)

    const user = db.users.find((entry) => entry.email.toLowerCase() === email.trim().toLowerCase())

    if (!user || user.password !== password) {
      return errorResponse(401, 'Invalid email or password.')
    }

    const { password: _password, ...safeUser } = user

    return okWithMessage(
      { token: issueToken(user.id), user: safeUser },
      `Welcome back, ${user.name.split(' ')[0]}.`,
    )
  }),

  http.post(
    `${API}/auth/logout`,
    withAuth(() => okWithMessage(null, 'Signed out successfully.')),
  ),
]
