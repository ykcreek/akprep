import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { LoadingScreen } from '@/shared/components'
import { apiFetch, ApiError } from './api'
import { useAuth } from './AuthContext'
import { homeFor, type Role } from './session'

interface ProtectedRouteProps {
  role: Role
  children: ReactNode
}

/**
 * Shows children only to a signed-in user with the given role, after
 * confirming the token with the server. This only controls what is displayed;
 * the API enforces access itself.
 */
export function ProtectedRoute({ role, children }: ProtectedRouteProps) {
  const { session, logout } = useAuth()
  const location = useLocation()
  const token = session?.token
  const [verifiedToken, setVerifiedToken] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    apiFetch('/auth/check', token, { method: 'POST' })
      .then(() => !cancelled && setVerifiedToken(token))
      .catch((err) => {
        if (cancelled) return
        if (err instanceof ApiError && err.status === 401) logout()
        else setVerifiedToken(token) // server unreachable: let the page show its own error
      })
    return () => {
      cancelled = true
    }
  }, [token, logout])

  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (session.role !== role) return <Navigate to={homeFor(session.role)} replace />
  if (verifiedToken !== session.token) return <LoadingScreen />

  return <>{children}</>
}
