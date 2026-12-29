import { useId, useState, type FormEvent } from 'react'
import { Alert } from '../Alert/Alert'
import { Button } from '../Button/Button'
import { Field, Form } from '../Form/Form'
import { Input } from '../Input/Input'
import { Link } from '../Link/Link'
import { Stack } from '../Stack/Stack'
import { Text } from '../Text/Text'

/** Where the signup came from, to be stored with the address. */
export type SignupSource = 'hero' | 'router' | 'footer' | 'post-purchase' | 'product'

export interface EmailCaptureProps {
  source: SignupSource
  /** Button text. */
  cta: string
}

/** One-field email signup. Preview only until an email list tool is chosen. */
export function EmailCapture({ source, cta }: EmailCaptureProps) {
  const id = useId()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address, like name@example.com.')
      return
    }
    // TODO: send { email, source } to the email list tool once one is chosen
    setSubmitted(true)
  }

  if (submitted) {
    return <Alert tone="warning">Preview only — our email list isn’t connected yet, so your address wasn’t saved.</Alert>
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
      <Stack gap={2}>
        <Button type="submit" size="lg" fullWidth>
          {cta}
        </Button>
        <Text size="xs" tone="muted">
          See our <Link to="/privacy">Privacy Policy</Link>.
        </Text>
      </Stack>
    </Form>
  )
}
