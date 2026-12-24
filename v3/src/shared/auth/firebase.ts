/*
 * Firebase Authentication + role lookup over REST (same approach as v2, no SDK).
 */
import { env } from '@/shared/config/env'
import type { Role } from './session'

interface SignInResponse {
  idToken: string
  localId: string
  expiresIn: string
}

/** Firebase error codes that all mean "wrong email or password". */
const CREDENTIAL_ERRORS = ['INVALID_LOGIN_CREDENTIALS', 'EMAIL_NOT_FOUND', 'INVALID_PASSWORD', 'INVALID_EMAIL']

export class AuthError extends Error {}

export async function signInWithPassword(email: string, password: string): Promise<SignInResponse> {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${env.firebaseApiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  )
  const data = await res.json()

  if (!res.ok) {
    const code: string = data?.error?.message ?? ''
    // One message for every credential failure, so the form can't be used to
    // discover which emails have accounts.
    if (CREDENTIAL_ERRORS.some((c) => code.startsWith(c))) throw new AuthError('Invalid email or password.')
    if (code.startsWith('TOO_MANY_ATTEMPTS')) throw new AuthError('Too many attempts. Please wait a few minutes and try again.')
    if (code.startsWith('USER_DISABLED')) throw new AuthError('This account has been disabled. Contact us for help.')
    throw new AuthError('Sign-in failed. Please try again.')
  }

  return data as SignInResponse
}

/**
 * Reads users/{uid}.role from Firestore.
 * Sends the user's ID token so this keeps working once Firestore security
 * rules only let signed-in users read their own user document.
 */
export async function fetchUserRole(uid: string, idToken: string): Promise<Role> {
  const res = await fetch(
    `https://firestore.googleapis.com/v1/projects/${env.firebaseProjectId}/databases/(default)/documents/users/${encodeURIComponent(uid)}`,
    { headers: { Authorization: `Bearer ${idToken}` } },
  )
  const data = await res.json()
  const role = data?.fields?.role?.stringValue

  if (role === 'admin' || role === 'student') return role
  throw new AuthError('Your account is not set up yet. Contact us for help.')
}
