import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAdminSession } from './session'

/** Shows the admin pages only with a current pass; otherwise sends to the sign-in page and back again after. */
export function AdminGate({ children }: { children: ReactNode }) {
  const session = useAdminSession()
  const { pathname, search } = useLocation()
  if (!session) {
    const next = encodeURIComponent(pathname + search)
    return <Navigate to={`/admin/login?next=${next}`} replace />
  }
  return children
}
