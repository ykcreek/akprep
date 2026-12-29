import { env } from '@/shared/config/env'
import { fieldOrder, type IntakeErrors, type IntakeValues } from './intake'

export type SubmitResult =
  | { ok: true }
  | {
      ok: false
      /** Shown above the form. */
      message: string
      /** Per-field errors from the server's own checks, when it found any. */
      errors?: IntakeErrors
    }

/** Sends the form to the backend, which emails it to the founders with a CSV attached. */
export async function submitIntake(values: IntakeValues): Promise<SubmitResult> {
  let res: Response
  try {
    res = await fetch(`${env.apiUrl}/interest-form/submit-form`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
  } catch {
    return { ok: false, message: 'We couldn’t reach our server. Check your connection and try again.' }
  }

  if (res.ok) return { ok: true }

  const data = (await res.json().catch(() => ({}))) as { errors?: Record<string, unknown> }

  if (res.status === 400 && data.errors) {
    // Keep only fields the form knows, with string messages
    const errors: IntakeErrors = {}
    for (const key of fieldOrder) {
      const message = data.errors[key]
      if (typeof message === 'string') errors[key] = message
    }
    return { ok: false, message: 'Some answers need fixing before you can submit.', errors }
  }
  if (res.status === 429) {
    return { ok: false, message: 'You’ve sent a few forms in a row. Please wait a few minutes and try again.' }
  }
  return { ok: false, message: 'Something went wrong sending your form. Please try again.' }
}
