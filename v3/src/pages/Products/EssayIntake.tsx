import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Alert, Button, Card, Field, Form, Input, Link, Section, SectionHeader, Stack, Text, Textarea } from '@/shared/components'
import { learningOnly } from '@/shared/config/products'
import { site } from '@/shared/config/site'
import { postJson } from '@/shared/utils/postJson'

const fields = ['school', 'prompt', 'deadline', 'essay', 'email'] as const
type Key = (typeof fields)[number]

const messages: Record<Key, string> = {
  school: 'Enter the school this essay is for.',
  prompt: 'Paste the prompt you are answering.',
  deadline: 'Enter the application deadline.',
  essay: 'Paste your draft.',
  email: 'Enter a valid email address, like name@example.com.',
}

/** Same limits as the server (server/app/routes/essay_review.py) */
const limits: Partial<Record<Key, number>> = { school: 200, prompt: 3000, essay: 25000 }

/**
 * Essay Review intake. Reached through a link carrying the Stripe checkout id
 * (?session_id=...); the server checks that purchase with Stripe before accepting.
 */
export default function EssayIntake() {
  const [params] = useSearchParams()
  const checkoutId = params.get('session_id') ?? ''
  const [values, setValues] = useState<Record<Key, string>>({ school: '', prompt: '', deadline: '', essay: '', email: '' })
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({})
  const [submitError, setSubmitError] = useState('')
  // Connection or server faults (not refusals) get the "email us" fallback
  const [canRetry, setCanRetry] = useState(false)
  const [sending, setSending] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const bind = (key: Key) => ({
    name: key,
    value: values[key],
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [key]: e.target.value }))
      setErrors((v) => ({ ...v, [key]: undefined }))
    },
  })

  const showErrors = (found: Partial<Record<Key, string>>) => {
    setErrors(found)
    const first = fields.find((k) => found[k])
    if (first) document.getElementById(first)?.focus()
    return Boolean(first)
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending) return
    setSubmitError('')
    const found: Partial<Record<Key, string>> = {}
    for (const key of fields) {
      const limit = limits[key]
      if (!values[key].trim()) found[key] = messages[key]
      else if (limit && values[key].trim().length > limit) found[key] = `Please keep this under ${limit.toLocaleString()} characters.`
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) found.email = messages.email
    if (showErrors(found)) return

    setSending(true)
    const result = await postJson('/essay-review/submit', { ...values, checkoutId })
    setSending(false)
    if (result.ok) {
      setSubmitted(true)
      return
    }
    const fromServer: Partial<Record<Key, string>> = {}
    for (const key of fields) if (result.errors[key]) fromServer[key] = result.errors[key]
    showErrors(fromServer)
    setSubmitError(result.message)
    setCanRetry(result.status === 0 || result.status >= 500)
  }

  const contact = (
    <Link href={`mailto:${site.contactEmail}`}>{site.contactEmail}</Link>
  )

  return (
    <Section spacing="lg" container="sm">
      <Stack gap={8}>
        <SectionHeader title="Send Your Essay" level={1} lines={false} />
        <Card padding={8}>
          {!checkoutId ? (
            <Alert tone="warning">
              This form opens from the link in your Essay Review purchase email. Use that link, or email us at {contact}{' '}
              and we’ll help.
            </Alert>
          ) : submitted ? (
            <Alert tone="success">
              Got it, thank you! We’ve emailed you a confirmation, and your feedback will come by email.
            </Alert>
          ) : (
            <Form noValidate onSubmit={onSubmit} aria-label="Essay review intake">
              <Field id="school" label="Target school" required error={errors.school}>
                <Input {...bind('school')} />
              </Field>
              <Field id="prompt" label="Essay prompt" required error={errors.prompt}>
                <Textarea rows={3} {...bind('prompt')} />
              </Field>
              <Field id="deadline" label="Application deadline" required error={errors.deadline}>
                <Input type="date" {...bind('deadline')} />
              </Field>
              <Field id="essay" label="Your draft" required error={errors.essay}>
                <Textarea rows={12} {...bind('essay')} />
              </Field>
              <Field id="email" label="Email" required error={errors.email}>
                <Input type="email" autoComplete="email" {...bind('email')} />
              </Field>
              <Stack gap={3}>
                {/* Beside the button, where the person is looking when sending fails */}
                {submitError && (
                  <Alert tone="danger">
                    {submitError}
                    {canRetry && <> If it keeps happening, email us at {contact}.</>}
                  </Alert>
                )}
                <Button type="submit" size="lg" fullWidth disabled={sending} aria-busy={sending}>
                  {sending ? 'Sending…' : 'Submit'}
                </Button>
              </Stack>
              <Text size="xs" tone="muted">
                {learningOnly}
              </Text>
            </Form>
          )}
        </Card>
      </Stack>
    </Section>
  )
}
