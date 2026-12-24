/**
 * The interest form's fields, choices and validation. Kept apart from the UI so
 * the server can mirror the same rules when the form is connected.
 */

export interface IntakeValues {
  firstName: string
  lastName: string
  email: string
  phone: string
  /** 'yes' if 18 or older */
  adult: '' | 'yes' | 'no'
  guardianName: string
  guardianEmail: string
  college: string
  term: string
  gpa: string
  sat: string
  act: string
  schools: string
  extracurriculars: string
  spokenBefore: '' | 'yes' | 'no'
  consultant: string
  plan: string
  notes: string
  agreeTerms: boolean
  guardianConsent: boolean
  smsOptIn: boolean
  /** Honeypot — real people leave it empty. */
  website: string
}

export type IntakeErrors = Partial<Record<keyof IntakeValues, string>>

export const emptyIntake: IntakeValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  adult: '',
  guardianName: '',
  guardianEmail: '',
  college: '',
  term: '',
  gpa: '',
  sat: '',
  act: '',
  schools: '',
  extracurriculars: '',
  spokenBefore: '',
  consultant: 'none',
  plan: '',
  notes: '',
  agreeTerms: false,
  guardianConsent: false,
  smsOptIn: false,
  website: '',
}

/** The next few application terms, worked out from today's date so the list never goes stale. */
export function upcomingTerms(count = 4, today = new Date()) {
  const terms: { value: string; label: string }[] = []
  let year = today.getFullYear()
  // Before July the next term to apply for is Fall this year; otherwise Spring next year
  let fall = today.getMonth() < 6
  if (!fall) year += 1
  while (terms.length < count) {
    const label = `${fall ? 'Fall' : 'Spring'} ${year}`
    terms.push({ value: label.toLowerCase().replace(' ', '-'), label })
    if (fall) year += 1
    fall = !fall
  }
  return [...terms, { value: 'unsure', label: 'Not sure yet' }]
}

export const consultantChoices = [
  { value: 'none', label: 'No preference' },
  { value: 'krissh', label: 'Krissh' },
  { value: 'arnav', label: 'Arnav' },
]

export const planOptions = [
  { value: 'package', label: 'Vita Prep Package (5 hours)' },
  { value: 'hourly', label: 'Hourly sessions' },
  { value: 'unsure', label: 'Not sure yet' },
]

export const yesNo = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
]

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const digits = (s: string) => s.replace(/\D/g, '')

function inRange(value: string, min: number, max: number) {
  const n = Number(value)
  return value.trim() !== '' && Number.isFinite(n) && n >= min && n <= max
}

/** Returns an error per invalid field; empty object when the form is valid. */
export function validateIntake(v: IntakeValues): IntakeErrors {
  const e: IntakeErrors = {}

  if (!v.firstName.trim()) e.firstName = 'Enter your first name.'
  if (!v.lastName.trim()) e.lastName = 'Enter your last name.'
  if (!EMAIL.test(v.email.trim())) e.email = 'Enter a valid email address, like name@example.com.'
  if (v.phone.trim() && digits(v.phone).length < 10) e.phone = 'Enter a phone number with area code.'
  if (v.smsOptIn && !v.phone.trim()) e.phone = 'Enter a phone number so we can text you, or untick the texting box.'

  if (!v.adult) e.adult = 'Tell us whether you are 18 or older.'
  if (v.adult === 'no') {
    if (!v.guardianName.trim()) e.guardianName = 'Enter your parent or guardian’s name.'
    if (!EMAIL.test(v.guardianEmail.trim())) e.guardianEmail = 'Enter your parent or guardian’s email address.'
    if (!v.guardianConsent) e.guardianConsent = 'A parent or guardian needs to agree before you submit.'
  }

  if (!v.college.trim()) e.college = 'Enter the college or university you attend now.'
  if (!v.term) e.term = 'Choose when you plan to transfer.'
  if (v.gpa.trim() && !inRange(v.gpa, 0, 5)) e.gpa = 'Enter a GPA between 0 and 5, like 3.7.'
  if (v.sat.trim() && !inRange(v.sat, 400, 1600)) e.sat = 'SAT scores are between 400 and 1600.'
  if (v.act.trim() && !inRange(v.act, 1, 36)) e.act = 'ACT scores are between 1 and 36.'
  if (!v.schools.trim()) e.schools = 'List the schools you are considering, or write “not sure yet”.'

  if (!v.spokenBefore) e.spokenBefore = 'Tell us whether you have spoken with us before.'
  if (!v.agreeTerms) e.agreeTerms = 'You need to agree to the Terms and Privacy Policy to submit.'

  return e
}

/** Field order on the page, used to move focus to the first error. */
export const fieldOrder: (keyof IntakeValues)[] = [
  'firstName',
  'lastName',
  'email',
  'phone',
  'adult',
  'guardianName',
  'guardianEmail',
  'college',
  'term',
  'gpa',
  'sat',
  'act',
  'schools',
  'extracurriculars',
  'spokenBefore',
  'consultant',
  'plan',
  'notes',
  'guardianConsent',
  'agreeTerms',
  'smsOptIn',
]
