import { useId, useState, type FormEvent } from 'react'
import type { ProductId } from '@/shared/config/products'
import { postJson } from '@/shared/utils/postJson'
import { Alert } from '../Alert/Alert'
import { Button } from '../Button/Button'
import { Field, Form } from '../Form/Form'
import { Honeypot } from '../Honeypot/Honeypot'
import { Input } from '../Input/Input'
import { Link } from '../Link/Link'
import { Stack } from '../Stack/Stack'
import { Text } from '../Text/Text'

/** Where the signup came from, to be stored with the address. */
export type SignupSource = 'hero' | 'router' | 'post-purchase' | 'product'

/** What they are signing up for: the free checklist, or a product's waitlist. */
export type SignupList = Exclude<ProductId, 'one-on-one'>

export interface EmailCaptureProps {
  source: SignupSource
  /** Defaults to the free checklist. */
  list?: SignupList
  /** Button text. */
  cta: string
}

/**
 * One-field email signup. The server adds the address to our email list and, for the
 * checklist, emails the PDF (server/app/routes/signup.py).
 */
export function EmailCapture({ source, list = 'checklist', cta }: EmailCaptureProps) {
  const id = useId()
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState<null | { emailed: boolean }>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending) return
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address, like name@example.com.')
      return
    }
    setSending(true)
    const result = await postJson<{ emailed?: boolean }>('/signup/email', { email: email.trim(), list, source, website })
    setSending(false)
    if (result.ok) setDone({ emailed: Boolean(result.data.emailed) })
    else setError(result.errors.email ?? result.message)
  }

  if (done) {
    return (
      <Alert tone="success">
        {done.emailed
          ? 'Check your inbox: the checklist is on its way. If it isn’t there in a few minutes, look in spam.'
          : list === 'checklist'
            ? 'You’re on the list. We’ll email you the checklist soon.'
            : 'You’re on the waitlist. We’ll email you when it’s available.'}
      </Alert>
    )
  }

  return (
    <Form gap={3} noValidate onSubmit={onSubmit} data-source={source} className="w-full text-left">
      <Field id={id} label="Email" error={error || undefined}>
        <Input
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            setError('')
          }}
        />
      </Field>
      <Honeypot name="website" value={website} onChange={(e) => setWebsite(e.target.value)} />
      <Stack gap={2}>
        <Button type="submit" size="lg" fullWidth disabled={sending} aria-busy={sending}>
          {sending ? 'Sending…' : cta}
        </Button>
        <Text size="xs" tone="muted">
          We’ll email you {list === 'checklist' ? 'the checklist and occasional transfer tips' : 'when it’s available'}.
          Unsubscribe any time. See our <Link to="/privacy">Privacy Policy</Link>.
        </Text>
      </Stack>
    </Form>
  )
}
