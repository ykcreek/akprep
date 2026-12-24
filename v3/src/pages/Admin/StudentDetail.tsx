import { ExternalLink, Paperclip } from 'lucide-react'
import {
  Alert,
  Box,
  Button,
  CardTitle,
  DataField,
  DataList,
  Embed,
  Heading,
  isEmbeddable,
  Link,
  Overlay,
  Placeholder,
  Split,
  Stack,
  Text,
} from '@/shared/components'
import { formatDate, fullName, type Student } from '@/shared/types/student'

interface StudentDetailProps {
  student: Student | null
  onClose: () => void
}

/**
 * Document links come from what students typed into a form, so they are
 * untrusted. Only Google Drive/Docs links are previewed inline; anything else
 * is shown as a clearly labeled external link the admin can choose to open.
 */
function DocumentPreview({ url }: { url?: string }) {
  if (!url) {
    return <Placeholder icon={<Paperclip size={28} />} title="No documents" description="No résumé or transcript link was submitted." />
  }
  if (isEmbeddable(url)) {
    return <Embed src={url.replace('/view', '/preview')} title="Submitted document" height={560} className="rounded-sm border border-line" />
  }
  return (
    <Stack gap={3}>
      <Alert tone="warning">This link isn’t from Google Drive, so it isn’t previewed here. Only open it if you trust it.</Alert>
      <Link href={url} variant="secondary">
        <ExternalLink size={16} aria-hidden="true" /> Open link in new tab
      </Link>
    </Stack>
  )
}

export function StudentDetail({ student, onClose }: StudentDetailProps) {
  return (
    <Overlay
      open={student !== null}
      onClose={onClose}
      title="Student Profile"
      variant="fullscreen"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button variant="dark" disabled title="Coming soon">
            Update Record Status
          </Button>
        </>
      }
    >
      {student && (
        <Box padding={8}>
          <Stack gap={10}>
            <Stack gap={2} align="center">
              <Heading level={2} size="xl" align="center">
                {fullName(student)}
              </Heading>
              <Text size="sm" tone="muted" align="center">
                {[student.email, student.phone ?? 'No phone', formatDate(student.submittedAt) && `Submitted ${formatDate(student.submittedAt)}`]
                  .filter(Boolean)
                  .join('  |  ')}
              </Text>
            </Stack>

            <Split align="start" gap={10}>
              <Stack gap={8}>
                <Stack gap={4}>
                  <CardTitle>Academic Credentials</CardTitle>
                  <DataList columns={3}>
                    <DataField label="Current Institution" boxed>
                      {student.college ?? '—'}
                    </DataField>
                    <DataField label="GPA" boxed highlight>
                      {student.gpa ?? '—'}
                    </DataField>
                    <DataField label="SAT / ACT" boxed>
                      {[student.sat && `SAT ${student.sat}`, student.act && `ACT ${student.act}`].filter(Boolean).join(' · ') || 'N/A'}
                    </DataField>
                  </DataList>
                </Stack>

                <Stack gap={4}>
                  <CardTitle>Strategic Objectives</CardTitle>
                  <DataList>
                    <DataField label="Target Schools" boxed>
                      {student.targetSchools ?? '—'}
                    </DataField>
                    <DataField label="Consultant Preference" boxed>
                      {student.consultantPreference ?? 'None'}
                    </DataField>
                    <DataField label="Plan" boxed>
                      {student.plan ?? 'None'}
                    </DataField>
                  </DataList>
                </Stack>

                <Stack gap={4}>
                  <CardTitle>Narrative & Background</CardTitle>
                  <Text tone="secondary" className="whitespace-pre-line">
                    {student.extracurriculars ?? 'No extracurriculars listed.'}
                  </Text>
                  {student.notes && (
                    <Text tone="secondary" italic className="whitespace-pre-line">
                      {student.notes}
                    </Text>
                  )}
                </Stack>
              </Stack>

              <Stack gap={4}>
                <CardTitle>Document Preview</CardTitle>
                <DocumentPreview url={student.documentUrl} />
              </Stack>
            </Split>
          </Stack>
        </Box>
      )}
    </Overlay>
  )
}
