import { useState, type ChangeEvent, type FormEvent } from 'react'
import { CircleCheck } from 'lucide-react'
import {
  Alert,
  Button,
  Card,
  Checkbox,
  ChoiceGroup,
  Field,
  Fieldset,
  Form,
  Grid,
  Heading,
  Honeypot,
  Input,
  Link,
  Select,
  Stack,
  Text,
  Textarea,
} from '@/shared/components'
import { legal, site } from '@/shared/config/site'
import {
  consultantChoices,
  emptyIntake,
  fieldOrder,
  planOptions,
  upcomingTerms,
  validateIntake,
  yesNo,
  type IntakeErrors,
  type IntakeValues,
} from './intake'
import { submitIntake } from './submitIntake'

const terms = upcomingTerms()

/** Our own interest form. Checks answers in the browser, then the server checks them again and emails the founders. */
export function IntakeForm() {
  const [values, setValues] = useState<IntakeValues>(emptyIntake)
  const [errors, setErrors] = useState<IntakeErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const errorCount = Object.keys(errors).length
  const set = <K extends keyof IntakeValues>(key: K, value: IntakeValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    // Clear a field's error as soon as it is edited
    if (errors[key])
      setErrors((current) => {
        const next = { ...current }
        delete next[key]
        return next
      })
  }
  const text = (key: keyof IntakeValues) => ({
    name: key,
    value: values[key] as string,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      set(key, e.target.value as never),
  })

  const focusFirstError = (found: IntakeErrors) => {
    const first = fieldOrder.find((k) => found[k])
    if (!first) return false
    const el = document.getElementById(first) ?? document.querySelector<HTMLElement>(`[name="${first}"]`)
    el?.focus()
    return true
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending) return
    setSubmitError(null)

    const found = validateIntake(values)
    setErrors(found)
    if (focusFirstError(found)) return

    setSending(true)
    const result = await submitIntake(values)
    setSending(false)

    if (result.ok) {
      setSubmitted(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setSubmitError(result.message)
    if (result.errors && Object.keys(result.errors).length > 0) {
      setErrors(result.errors)
      focusFirstError(result.errors)
    }
  }

  if (submitted) {
    return (
      <Card padding={10} className="text-center">
        <Stack gap={4} align="center">
          <CircleCheck size={48} aria-hidden="true" className="text-success" />
          <Heading level={2} size="2xl">
            Thanks, {values.firstName.trim()}!
          </Heading>
          <Text tone="secondary" measure align="center">
            We’ve got your answers. A founder will read them and email you at{' '}
            <Text as="strong" weight="semibold">
              {values.email.trim()}
            </Text>{' '}
            within a few days.
          </Text>
          <Text size="sm" tone="muted" align="center">
            Questions in the meantime? Email <Link href={`mailto:${site.contactEmail}`}>{site.contactEmail}</Link>.
          </Text>
        </Stack>
      </Card>
    )
  }

  return (
    <Card padding={6} className="sm:p-10">
      <Form gap={10} noValidate onSubmit={onSubmit} aria-label={`${site.name} interest form`}>
        {errorCount > 0 && (
          <Alert tone="danger">
            {errorCount === 1 ? 'One answer needs' : `${errorCount} answers need`} fixing before you can submit.
          </Alert>
        )}

        <Fieldset step={1} legend="About you">
          <Grid columns={2} gap={5}>
            <Field id="firstName" label="First name" required error={errors.firstName}>
              <Input autoComplete="given-name" {...text('firstName')} />
            </Field>
            <Field id="lastName" label="Last name" required error={errors.lastName}>
              <Input autoComplete="family-name" {...text('lastName')} />
            </Field>
            <Field id="email" label="Email" required error={errors.email}>
              <Input type="email" autoComplete="email" {...text('email')} />
            </Field>
            <Field id="phone" label="Phone" hint="Optional, unless you want texts." error={errors.phone}>
              <Input type="tel" autoComplete="tel" inputMode="tel" {...text('phone')} />
            </Field>
          </Grid>

          <ChoiceGroup
            name="adult"
            legend="Are you 18 or older?"
            choices={yesNo}
            value={values.adult}
            onChange={(v) => set('adult', v as IntakeValues['adult'])}
            required
            error={errors.adult}
          />

          {values.adult === 'no' && (
            <Card tone="surface" padding={6}>
              <Stack gap={5}>
                <Text size="sm" tone="secondary">
                  Because you’re under {legal.adultAge}, we need a parent or guardian’s details and their agreement
                  before we can work with you.
                </Text>
                <Grid columns={2} gap={5}>
                  <Field id="guardianName" label="Parent or guardian’s name" required error={errors.guardianName}>
                    <Input {...text('guardianName')} />
                  </Field>
                  <Field id="guardianEmail" label="Parent or guardian’s email" required error={errors.guardianEmail}>
                    <Input type="email" {...text('guardianEmail')} />
                  </Field>
                </Grid>
              </Stack>
            </Card>
          )}
        </Fieldset>

        <Fieldset step={2} legend="Your academics" description="Rough numbers are fine — leave out anything you don’t have yet.">
          <Grid columns={2} gap={5}>
            <Field id="college" label="Current college or university" required error={errors.college}>
              <Input autoComplete="organization" {...text('college')} />
            </Field>
            <Field id="term" label="When do you want to transfer?" required error={errors.term}>
              <Select options={terms} placeholder="Choose a term" {...text('term')} />
            </Field>
          </Grid>
          <Grid columns={3} gap={3} respond="fixed" className="sm:gap-5">
            <Field id="gpa" label="GPA" error={errors.gpa}>
              <Input inputMode="decimal" placeholder="3.7" {...text('gpa')} />
            </Field>
            <Field id="sat" label="SAT" error={errors.sat}>
              <Input inputMode="numeric" placeholder="1450" {...text('sat')} />
            </Field>
            <Field id="act" label="ACT" error={errors.act}>
              <Input inputMode="numeric" placeholder="32" {...text('act')} />
            </Field>
          </Grid>
          <Field id="schools" label="Schools you’re considering" required error={errors.schools}>
            <Textarea rows={3} placeholder="e.g. NYU Stern, Michigan Ross, UVA" {...text('schools')} />
          </Field>
          <Field id="extracurriculars" label="Activities and experience" hint="Clubs, jobs, research, leadership — anything you’re proud of.">
            <Textarea rows={4} {...text('extracurriculars')} />
          </Field>
        </Fieldset>

        <Fieldset step={3} legend="Working with us">
          <ChoiceGroup
            name="spokenBefore"
            legend="Have you spoken with us before?"
            choices={yesNo}
            value={values.spokenBefore}
            onChange={(v) => set('spokenBefore', v as IntakeValues['spokenBefore'])}
            required
            error={errors.spokenBefore}
          />
          <ChoiceGroup
            name="consultant"
            legend="Would you like to work with a particular founder?"
            choices={consultantChoices}
            value={values.consultant}
            onChange={(v) => set('consultant', v)}
          />
          <Field id="plan" label="Which option interests you?">
            <Select options={planOptions} placeholder="Choose one (optional)" {...text('plan')} />
          </Field>
          <Field id="notes" label="Anything else we should know?">
            <Textarea rows={4} {...text('notes')} />
          </Field>
        </Fieldset>

        <Fieldset step={4} legend="Agreements">
          {values.adult === 'no' && (
            <Checkbox
              id="guardianConsent"
              name="guardianConsent"
              checked={values.guardianConsent}
              onChange={(e) => set('guardianConsent', e.target.checked)}
              required
              error={errors.guardianConsent}
            >
              I am this student’s parent or guardian, or they have agreed to this submission, and I agree to the{' '}
              <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link> on their behalf.
            </Checkbox>
          )}
          <Checkbox
            id="agreeTerms"
            name="agreeTerms"
            checked={values.agreeTerms}
            onChange={(e) => set('agreeTerms', e.target.checked)}
            required
            error={errors.agreeTerms}
          >
            I agree to the <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link>, and I
            understand {site.name} does not guarantee admission.
          </Checkbox>
          <Checkbox
            id="smsOptIn"
            name="smsOptIn"
            checked={values.smsOptIn}
            onChange={(e) => set('smsOptIn', e.target.checked)}
          >
            Text me about my application and sessions. Optional. Message and data rates may apply; reply STOP to opt
            out at any time.
          </Checkbox>
        </Fieldset>

        <Honeypot name="website" value={values.website} onChange={(e) => set('website', e.target.value)} />

        <Stack gap={3}>
          {/* Beside the button, where the person is looking when sending fails */}
          {submitError && errorCount === 0 && (
            <Alert tone="danger">
              {submitError} If it keeps happening, email us at{' '}
              <Link href={`mailto:${site.contactEmail}`}>{site.contactEmail}</Link>.
            </Alert>
          )}
          <Button type="submit" size="lg" fullWidth disabled={sending} aria-busy={sending}>
            {sending ? 'Sending…' : 'Submit'}
          </Button>
          <Text size="xs" tone="muted" align="center">
            We use your answers only to evaluate fit and contact you, as described in our{' '}
            <Link to="/privacy">Privacy Policy</Link>.
          </Text>
        </Stack>
      </Form>
    </Card>
  )
}
