/*
 * The admin's signed-in pass, kept in localStorage.
 * The server signed it and checks it on every admin request, so editing it here grants nothing;
 * it only decides whether to show the portal or the sign-in page.
 */
import { useSyncExternalStore } from 'react'

export interface AdminSession {
  token: string
  email: string
  /** Unix time (seconds) when the pass expires */
  expiresAt: number
}

const KEY = 'vitaprep.admin'
const CHANGED = 'vitaprep-admin-session'

function read(): AdminSession | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const s = JSON.parse(raw) as Partial<AdminSession>
    if (typeof s.token !== 'string' || typeof s.email !== 'string' || typeof s.expiresAt !== 'number') return null
    // A minute's margin, so a request doesn't go out with a pass about to lapse
    return s.expiresAt * 1000 > Date.now() + 60_000 ? (s as AdminSession) : null
  } catch {
    return null
  }
}

// Cached so useSyncExternalStore sees the same object until the session really changes
let cachedRaw: string | null = null
let cached: AdminSession | null = null

export function loadAdminSession(): AdminSession | null {
  const raw = localStorage.getItem(KEY)
  if (raw !== cachedRaw) {
    cachedRaw = raw
    cached = read()
  }
  // Recheck expiry even when nothing was written
  return cached && cached.expiresAt * 1000 > Date.now() + 60_000 ? cached : null
}

export function saveAdminSession(session: AdminSession) {
  localStorage.setItem(KEY, JSON.stringify(session))
  window.dispatchEvent(new Event(CHANGED))
}

export function clearAdminSession() {
  localStorage.removeItem(KEY)
  window.dispatchEvent(new Event(CHANGED))
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange)
  window.addEventListener('storage', onChange) // signed in or out in another tab
  return () => {
    window.removeEventListener(CHANGED, onChange)
    window.removeEventListener('storage', onChange)
  }
}

/** The current admin session, re-rendering when it changes (sign-in, sign-out, another tab). */
export function useAdminSession() {
  return useSyncExternalStore(subscribe, loadAdminSession, () => null)
}
