import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Alert, Card, Heading, Link, Section, Stack, Text } from '@/shared/components'
import { GoogleSignInButton, saveAdminSession, useAdminSession } from '@/shared/admin'
import { env } from '@/shared/config/env'
import { site } from '@/shared/config/site'
import { postJson } from '@/shared/utils/postJson'

interface SessionReply {
  token: string
  email: string
  expiresAt: number
}

/** Only paths inside the portal, so ?next= can't send anyone to another site. */
function safeNext(value: string | null) {
  return value && value.startsWith('/admin') && !value.startsWith('//') ? value : '/admin'
}

/** Admin sign-in: Google accounts on the server's allowlist. */
export default function AdminLogin() {
  const session = useAdminSession()
  const navigate = useNavigate()
  const next = safeNext(useSearchParams()[0].get('next'))
  const [error, setError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)

  if (session) return <Navigate to={next} replace />

  const onCredential = async (credential: string) => {
    setChecking(true)
    setError(null)
    const result = await postJson<SessionReply>('/admin/session', { credential })
    setChecking(false)
    if (!result.ok) {
      setError(result.message)
      return
    }
    saveAdminSession(result.data)
    navigate(next, { replace: true })
  }

  return (
    <Section spacing="lg" container="sm">
      <Card padding={10} className="mx-auto w-full max-w-[26rem]">
        <Stack gap={6} align="center" className="text-center">
          <Stack gap={2} align="center">
            <Heading level={1} size="2xl">
              {site.name} Admin
            </Heading>
            <Text tone="secondary">Sign in with the Google account you were given access with.</Text>
          </Stack>

          {env.googleClientId ? (
            <GoogleSignInButton onCredential={onCredential} onError={setError} />
          ) : (
            <Alert tone="warning">Google sign-in isn’t set up for this site yet (VITE_GOOGLE_CLIENT_ID).</Alert>
          )}

          {checking && <Text size="sm" tone="secondary">Checking your access…</Text>}
          {error && <Alert tone="danger">{error}</Alert>}

          <Text size="sm" tone="muted">
            <Link to="/">Back to the site</Link>
          </Text>
        </Stack>
      </Card>
    </Section>
  )
}
