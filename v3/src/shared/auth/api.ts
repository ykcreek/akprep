/*
 * Calls to the Flask backend with the signed-in user's token.
 */
import { env } from '@/shared/config/env'

export class ApiError extends Error {
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function apiFetch<T>(
  path: string,
  token: string,
  options: { method?: 'GET' | 'POST'; body?: unknown } = {},
): Promise<T> {
  const res = await fetch(`${env.apiUrl}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body !== undefined && { 'Content-Type': 'application/json' }),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    // Show a generic message; server error text is not meant for users
    throw new ApiError(res.status === 401 ? 'Your session has expired.' : 'Something went wrong. Please try again.', res.status)
  }
  return data as T
}
