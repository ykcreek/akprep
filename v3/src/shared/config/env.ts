/**
 * Typed access to build-time environment variables (see .env.example).
 * Everything here is compiled into the public JavaScript bundle — never add secrets.
 */
function required(name: keyof ImportMetaEnv): string {
  const value = import.meta.env[name]
  if (!value) {
    throw new Error(`Missing ${name}. Copy .env.example to .env and fill it in.`)
  }
  return value
}

export const env = {
  apiUrl: required('VITE_API_URL').replace(/\/$/, ''),
  firebaseApiKey: required('VITE_FIREBASE_API_KEY'),
  firebaseProjectId: required('VITE_FIREBASE_PROJECT_ID'),
  /** Public by design: Google checks it against the allowed sites. Empty until the admin portal is set up. */
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '',
} as const
