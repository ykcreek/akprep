import { useCallback, useEffect, useState } from 'react'
import { apiFetch, ApiError } from './api'
import { useAuth } from './AuthContext'

interface QueryOptions {
  method?: 'GET' | 'POST'
  body?: unknown
}

interface QueryResult<T> {
  /** Last successful data (kept while refreshing). */
  data: T | undefined
  error: ApiError | undefined
  loading: boolean
  reload: () => void
}

/**
 * Loads data from the backend for the signed-in user.
 * Signs the user out if the server says the session expired (401).
 */
export function useApiQuery<T>(path: string, options: QueryOptions = {}): QueryResult<T> {
  const { session, logout } = useAuth()
  const token = session?.token
  const method = options.method ?? 'GET'
  const bodyJson = options.body === undefined ? undefined : JSON.stringify(options.body)
  const [reloadCount, setReloadCount] = useState(0)
  const requestKey = `${method} ${path} ${bodyJson ?? ''} ${token ?? ''} #${reloadCount}`

  const [result, setResult] = useState<{ key: string; data?: T; error?: ApiError }>()

  useEffect(() => {
    if (!token) return
    let cancelled = false
    apiFetch<T>(path, token, { method, body: bodyJson === undefined ? undefined : JSON.parse(bodyJson) })
      .then((data) => {
        if (!cancelled) setResult({ key: requestKey, data })
      })
      .catch((err: unknown) => {
        if (cancelled) return
        const error = err instanceof ApiError ? err : new ApiError('Could not reach the server.', 0)
        if (error.status === 401) logout()
        setResult((prev) => ({ key: requestKey, data: prev?.data, error }))
      })
    return () => {
      cancelled = true
    }
  }, [requestKey, path, token, method, bodyJson, logout])

  const loading = result?.key !== requestKey
  const reload = useCallback(() => setReloadCount((n) => n + 1), [])

  return { data: result?.data, error: loading ? undefined : result?.error, loading, reload }
}
