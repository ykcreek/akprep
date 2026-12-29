import { useEffect, useRef, useState } from 'react'
import { env } from '@/shared/config/env'

/** The bits of Google Identity Services ("Sign in with Google") we use. */
interface GoogleId {
  initialize(options: {
    client_id: string
    callback: (response: { credential?: string }) => void
    ux_mode?: 'popup'
    auto_select?: boolean
    itp_support?: boolean
  }): void
  renderButton(el: HTMLElement, options: Record<string, string | number>): void
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } }
  }
}

const SCRIPT = 'https://accounts.google.com/gsi/client'
let loading: Promise<GoogleId> | null = null

function loadGoogle(): Promise<GoogleId> {
  loading ??= new Promise((resolve, reject) => {
    const done = () => (window.google ? resolve(window.google.accounts.id) : reject(new Error('Google sign-in failed to load')))
    const script = document.createElement('script')
    script.src = SCRIPT
    script.async = true
    script.onload = done
    script.onerror = () => {
      loading = null
      reject(new Error('Google sign-in failed to load'))
    }
    document.head.appendChild(script)
  })
  return loading
}

export interface GoogleSignInButtonProps {
  /** Called with Google's ID token, which the server checks */
  onCredential: (credential: string) => void
  onError: (message: string) => void
}

/** Google's own "Sign in with Google" button. Needs VITE_GOOGLE_CLIENT_ID. */
export function GoogleSignInButton({ onCredential, onError }: GoogleSignInButtonProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  // Keep the latest handlers without re-rendering Google's button
  const handlers = useRef({ onCredential, onError })
  useEffect(() => {
    handlers.current = { onCredential, onError }
  })

  useEffect(() => {
    let live = true
    loadGoogle()
      .then((google) => {
        if (!live || !ref.current) return
        google.initialize({
          client_id: env.googleClientId,
          callback: ({ credential }) =>
            credential ? handlers.current.onCredential(credential) : handlers.current.onError('Google sign-in was cancelled.'),
          ux_mode: 'popup',
          auto_select: false,
          itp_support: true,
        })
        google.renderButton(ref.current, { theme: 'outline', size: 'large', text: 'signin_with', shape: 'rectangular', width: 280 })
        setReady(true)
      })
      .catch(() => live && handlers.current.onError('Couldn’t load Google sign-in. Check your connection, or turn off blockers for this page.'))
    return () => {
      live = false
    }
  }, [])

  return <div ref={ref} className="flex min-h-11 justify-center" aria-busy={!ready} />
}
