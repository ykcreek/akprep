import { useState, type FormEvent } from 'react'
import { Alert, Button, Card, Field, Form, Input, Section, SectionHeader, Stack, Text, Textarea } from '@/shared/components'
import { learningOnly } from '@/shared/config/products'

const fields = ['school', 'prompt', 'deadline', 'essay', 'email'] as const
type Key = (typeof fields)[number]

const messages: Record<Key, string> = {
  school: 'Enter the school this essay is for.',
  prompt: 'Paste the prompt you are answering.',
  deadline: 'Enter the application deadline.',
  essay: 'Paste your draft.',
  email: 'Enter a valid email address, like name@example.com.',
}

/** Essay Review intake. Preview only: nothing is sent or stored yet. */
export default function EssayIntake() {
  const [values, setValues] = useState<Record<Key, string>>({ school: '', prompt: '', deadline: '', essay: '', email: '' })
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({})
  const [submitted, setSubmitted] = useState(false)

  const bind = (key: Key) => ({
    name: key,
    value: values[key],
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [key]: e.target.value }))
      setErrors((v) => ({ ...v, [key]: undefined }))
    },
  })

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const found: Partial<Record<Key, string>> = {}
    for (const key of fields) if (!values[key].trim()) found[key] = messages[key]
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) found.email = messages.email
    setErrors(found)
    const first = fields.find((k) => found[k])
    if (first) document.getElementById(first)?.focus()
    // TODO: send to the server once the endpoint is ready
    else setSubmitted(true)
  }

  return (
    <Section spacing="lg" container="sm">
      <Stack gap={8}>
        <SectionHeader title="Send Your Essay" level={1} lines={false} />
        <Card padding={8}>
          {submitted ? (
            <Alert tone="warning">Preview only — this form isn’t connected yet, so nothing was sent.</Alert>
          ) : (
            <Form noValidate onSubmit={onSubmit} aria-label="Essay review intake">
              <Alert tone="warning">Preview — this form isn’t connected yet. Submitting won’t send anything.</Alert>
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
              <Button type="submit" size="lg" fullWidth>
                Submit
              </Button>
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
