import { useMemo } from 'react'
import { FileUp, MessageSquare, ShieldCheck, User } from 'lucide-react'
import {
  Alert,
  Badge,
  Button,
  Card,
  CardTitle,
  DataField,
  DataList,
  LoadingScreen,
  Placeholder,
  Section,
  SectionHeader,
  Split,
  Stack,
  Text,
} from '@/shared/components'
import { useAuth } from '@/shared/auth/AuthContext'
import { useApiQuery } from '@/shared/auth/useApiQuery'
import { normalizeStudent, type Student } from '@/shared/types/student'

export default function Client() {
  const { session } = useAuth()
  // uid is still sent for compatibility with the current backend.
  // TODO(security): the server must use the uid from the verified token instead.
  const { data, error, loading, reload } = useApiQuery<{ student: Record<string, unknown> }>('/client/info', {
    method: 'POST',
    body: { uid: session?.uid },
  })
  const student = useMemo<Student | null>(() => (data ? normalizeStudent(data.student) : null), [data])

  if (error && error.status !== 401) {
    return (
      <Section spacing="lg" container="sm">
        <Stack gap={4} align="center">
          <Alert tone="danger">
            {error.status === 404
              ? 'We couldn’t find a profile linked to your account. Contact us and we’ll fix it.'
              : 'We couldn’t load your profile. Please try again.'}
          </Alert>
          <Button variant="secondary" onClick={reload}>
            Try again
          </Button>
        </Stack>
      </Section>
    )
  }

  if (loading || !student) return <LoadingScreen message="Loading your dashboard…" />

  return (
    <Section spacing="md">
      <Stack gap={12}>
        <Stack gap={3}>
          <SectionHeader title="Student Dashboard" level={1} />
          <Text tone="secondary" align="center">
            Welcome, {student.firstName || 'Student'}. Your personalized college consulting portal.
          </Text>
        </Stack>

        <Split align="start" gap={10}>
          <Card padding={8}>
            <Stack gap={6}>
              <CardTitle icon={<User size={16} />}>Academic Profile</CardTitle>
              <Stack gap={5}>
                <DataList>
                  <DataField label="Current Institution">{student.college ?? '—'}</DataField>
                </DataList>
                <DataList columns={2}>
                  <DataField label="GPA" highlight>
                    {student.gpa ?? '—'}
                  </DataField>
                  <DataField label="Tier">
                    <Badge icon={<ShieldCheck size={12} aria-hidden="true" />}>{student.plan ?? 'Standard'}</Badge>
                  </DataField>
                </DataList>
                <DataList>
                  <DataField label="Email">{student.email || '—'}</DataField>
                </DataList>
              </Stack>
            </Stack>
          </Card>

          <Stack gap={8}>
            <Card padding={8}>
              <Stack gap={5}>
                <CardTitle icon={<FileUp size={16} />}>Document Locker</CardTitle>
                <Placeholder
                  title="Uploads coming soon"
                  description="Secure uploads for transcripts and résumés will be available here shortly."
                />
                <Button variant="secondary" disabled fullWidth>
                  <FileUp size={18} aria-hidden="true" /> Upload New Document
                </Button>
              </Stack>
            </Card>

            <Card padding={8}>
              <Stack gap={5}>
                <CardTitle icon={<MessageSquare size={16} />}>Message Center</CardTitle>
                <Placeholder
                  title="Messaging coming soon"
                  description="Until then, email us and your advisor will reply directly."
                />
              </Stack>
            </Card>
          </Stack>
        </Split>
      </Stack>
    </Section>
  )
}
