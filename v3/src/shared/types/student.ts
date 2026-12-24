/**
 * A student record as the UI uses it. `normalizeStudent` maps raw records into
 * it — both backend/Firestore fields (camelCase) and the older Google-Sheet
 * column names v2 expected — so field-name differences live in one place.
 */
export interface Student {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  college?: string
  gpa?: string
  sat?: string
  act?: string
  targetSchools?: string
  extracurriculars?: string
  notes?: string
  consultantPreference?: string
  plan?: string
  submittedAt?: string
  documentUrl?: string
}

type Raw = Record<string, unknown>

function pick(raw: Raw, ...keys: string[]): string | undefined {
  for (const k of keys) {
    const v = raw[k]
    if (v !== undefined && v !== null && String(v).trim() !== '') return String(v).trim()
  }
  return undefined
}

export function normalizeStudent(raw: Raw, fallbackId = ''): Student {
  const prefs = [raw.prefKrissh === true || raw.prefKrissh === 'True' ? 'Krissh' : null, raw.prefArnav === true || raw.prefArnav === 'True' ? 'Arnav' : null]
    .filter(Boolean)
    .join(', ')

  return {
    id: pick(raw, 'id') ?? fallbackId,
    firstName: pick(raw, 'firstName', 'First Name') ?? '',
    lastName: pick(raw, 'lastName', 'Last Name') ?? '',
    email: pick(raw, 'email', 'Email Address') ?? '',
    phone: pick(raw, 'phone', 'Phone Number'),
    college: pick(raw, 'college', 'institution', 'Current College or University'),
    gpa: pick(raw, 'gpa', 'GPA'),
    sat: pick(raw, 'sat', 'SAT or ACT Score'),
    act: pick(raw, 'act'),
    targetSchools: pick(raw, 'colleges', 'What Schools Are You Considering?'),
    extracurriculars: pick(raw, 'extracurriculars', 'Notable Extracurriculars or Awards'),
    notes: pick(raw, 'notes'),
    consultantPreference: prefs || pick(raw, 'Do you have a specific consultant preference?'),
    plan: pick(raw, 'plan'),
    submittedAt: pick(raw, 'submittedAt', 'createdAt', 'Timestamp'),
    documentUrl: pick(raw, 'documentUrl', 'Resume/Transcript Link'),
  }
}

export function fullName(s: Student) {
  return `${s.firstName} ${s.lastName}`.trim() || 'Unnamed student'
}

/** Formats a date string, or returns undefined if it isn't a valid date. */
export function formatDate(value?: string) {
  if (!value) return undefined
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? undefined : d.toLocaleDateString()
}
