/*
 * Sends a form to the Flask backend as JSON. The server's error messages are written
 * for visitors, so they are shown as they are; anything unexpected gets a generic one.
 */
import { env } from '@/shared/config/env'

export type PostResult<T> =
  | { ok: true; data: T }
  | {
      ok: false
      status: number
      message: string
      /** Per-field messages from the server's own checks, when it found any. */
      errors: Record<string, string>
    }

const GENERIC = 'Something went wrong. Please try again.'

export async function postJson<T = Record<string, unknown>>(path: string, body: unknown): Promise<PostResult<T>> {
  let res: Response
  try {
    res = await fetch(`${env.apiUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    return { ok: false, status: 0, message: 'We couldn’t reach our server. Check your connection and try again.', errors: {} }
  }

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>
  if (res.ok) return { ok: true, data: data as T }

  const errors: Record<string, string> = {}
  if (data.errors && typeof data.errors === 'object') {
    for (const [key, value] of Object.entries(data.errors)) if (typeof value === 'string') errors[key] = value
  }
  if (typeof data.field === 'string' && typeof data.error === 'string') errors[data.field] = data.error

  // Our server's `error` is written for visitors; anything else (a proxy's error page) gets the generic text
  const message = typeof data.error === 'string' ? data.error : GENERIC
  return { ok: false, status: res.status, message, errors }
}
