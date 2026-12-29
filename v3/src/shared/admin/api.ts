/*
 * Calls to the server's /admin routes with the admin's pass.
 * The server's error messages for these routes are written for admins, so they are shown as is.
 */
import { useCallback, useEffect, useState } from 'react'
import { env } from '@/shared/config/env'
import { clearAdminSession, loadAdminSession } from './session'

export class AdminApiError extends Error {
  readonly status: number
  readonly field?: string
  constructor(message: string, status: number, field?: string) {
    super(message)
    this.status = status
    this.field = field
  }
}

interface Options {
  method?: 'GET' | 'POST' | 'DELETE'
  /** Sent as JSON */
  json?: unknown
  /** Sent as multipart form data (file uploads) */
  form?: FormData
}

export async function adminFetch<T>(path: string, { method = 'GET', json, form }: Options = {}): Promise<T> {
  const session = loadAdminSession()
  if (!session) {
    clearAdminSession()
    throw new AdminApiError('Please sign in again.', 401)
  }
  let res: Response
  try {
    res = await fetch(`${env.apiUrl}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${session.token}`,
        ...(json !== undefined && { 'Content-Type': 'application/json' }),
      },
      body: form ?? (json !== undefined ? JSON.stringify(json) : undefined),
    })
  } catch {
    throw new AdminApiError('Couldn’t reach the server. Check your connection and try again.', 0)
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string; field?: string }
  if (res.status === 401) clearAdminSession() // the portal then shows the sign-in page
  if (!res.ok) throw new AdminApiError(data.error ?? 'Something went wrong. Please try again.', res.status, data.field)
  return data as T
}

export interface AdminQuery<T> {
  data: T | null
  error: string | null
  loading: boolean
  reload: () => void
}

/** GET an admin route when the page opens, with loading and error states. */
export function useAdminQuery<T>(path: string): AdminQuery<T> {
  const [version, setVersion] = useState(0)
  const key = `${path}#${version}`
  // The latest answer and which request it was for; loading until it matches the current one
  const [result, setResult] = useState<{ key: string; data: T | null; error: string | null }>({ key: '', data: null, error: null })

  useEffect(() => {
    let live = true
    adminFetch<T>(path)
      .then((data) => live && setResult({ key, data, error: null }))
      .catch((e: unknown) => live && setResult((r) => ({ key, data: r.data, error: e instanceof Error ? e.message : 'Something went wrong.' })))
    return () => {
      live = false
    }
  }, [path, key])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  // Keep showing the previous data while reloading, so lists don't flash empty
  return { data: result.data, error: result.key === key ? result.error : null, loading: result.key !== key, reload }
}
