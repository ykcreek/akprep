import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Lock, Mail } from 'lucide-react'
import { Alert, Button, Card, Eyebrow, Field, Form, Input, Section, Stack, Text } from '@/shared/components'
import { useAuth } from '@/shared/auth/AuthContext'
import { AuthError, fetchUserRole, signInWithPassword } from '@/shared/auth/firebase'
import { homeFor } from '@/shared/auth/session'
import { site } from '@/shared/config/site'

export default function Login() {
  const { session, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Already signed in: go to the right dashboard
  if (session) return <Navigate to={homeFor(session.role)} replace />

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const auth = await signInWithPassword(email.trim(), password)
      const role = await fetchUserRole(auth.localId, auth.idToken)
      login({
        token: auth.idToken,
        uid: auth.localId,
        role,
        expiresAt: Date.now() + Number(auth.expiresIn) * 1000,
      })
      // Return to the page they were trying to open, if it belongs to their role
      const from = (location.state as { from?: string } | null)?.from
      navigate(from && from.startsWith(homeFor(role)) ? from : homeFor(role), { replace: true })
    } catch (err) {
      setError(err instanceof AuthError ? err.message : 'Sign-in failed. Check your connection and try again.')
      setSubmitting(false)
    }
  }

  const [first, ...rest] = site.name.toUpperCase().split(' ')

  return (
    <Section tone="surface" spacing="lg" container="sm" className="flex-1">
      <Card padding={10} className="mx-auto w-full max-w-md">
        <Stack gap={8}>
          <Stack gap={2} align="center">
            <Text as="span" size="xl" weight="bold" className="font-label tracking-label">
              {first}
              <Text as="span" tone="primary">
                {rest.join(' ')}
              </Text>
            </Text>
            <Eyebrow tone="muted">Member Portal</Eyebrow>
          </Stack>

          {error && <Alert tone="danger">{error}</Alert>}

          <Form onSubmit={onSubmit} aria-label="Sign in">
            <Field id="email" label="Email Address">
              <Input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<Mail size={18} />}
              />
            </Field>
            <Field id="password" label="Password">
              <Input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<Lock size={18} />}
              />
            </Field>
            <Button type="submit" variant="dark" size="lg" fullWidth disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign In'}
            </Button>
          </Form>

          <Text size="xs" tone="muted" align="center" italic className="border-t border-line-subtle pt-5">
            Login credentials will be provided to you upon service enrollment.
          </Text>
        </Stack>
      </Card>
    </Section>
  )
}
