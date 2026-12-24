/*
 * The signed-in session, persisted in localStorage.
 * The stored role only decides which screens to show — the server checks the
 * real role on every API call, so editing it in the browser grants nothing.
 */
export type Role = 'admin' | 'student'

export interface Session {
  token: string
  uid: string
  role: Role
  /** ms timestamp when the Firebase ID token expires (1 hour after sign-in). */
  expiresAt: number
}

const KEY = 'vitaprep.session'

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const s = JSON.parse(raw) as Partial<Session>
    const valid =
      typeof s.token === 'string' &&
      typeof s.uid === 'string' &&
      (s.role === 'admin' || s.role === 'student') &&
      typeof s.expiresAt === 'number'
    if (!valid || isExpired(s as Session)) {
      clearSession()
      return null
    }
    return s as Session
  } catch {
    clearSession()
    return null
  }
}

export function saveSession(session: Session) {
  localStorage.setItem(KEY, JSON.stringify(session))
}

export function clearSession() {
  localStorage.removeItem(KEY)
  // Clean up keys left by v2
  for (const legacy of ['token', 'uid', 'role']) localStorage.removeItem(legacy)
}

export function isExpired(session: Session) {
  return Date.now() >= session.expiresAt - 30_000 // treat as expired 30s early
}

export function homeFor(role: Role) {
  return role === 'admin' ? '/admin' : '/client'
}
