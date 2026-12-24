import { useMemo, useState } from 'react'
import { RefreshCw, Search } from 'lucide-react'
import { Alert, Badge, Button, DataTable, Input, Stack, Text, type Column } from '@/shared/components'
import { useApiQuery } from '@/shared/auth/useApiQuery'
import { AdminPage } from '@/shared/layout/AdminLayout/AdminPage'
import { formatDate, fullName, normalizeStudent, type Student } from '@/shared/types/student'
import { StudentDetail } from './StudentDetail'

const columns: Column<Student>[] = [
  {
    key: 'name',
    header: 'Name',
    width: 'md:w-1/4',
    render: (s) => (
      <Stack gap={0}>
        <Text as="span" weight="bold" className="truncate text-ink">
          {fullName(s)}
        </Text>
        <Text as="span" size="xs" tone="muted" className="truncate">
          {s.email}
        </Text>
      </Stack>
    ),
  },
  { key: 'college', header: 'Current Institution', width: 'md:w-1/4', hideOnMobile: true, render: (s) => s.college ?? '—' },
  { key: 'gpa', header: 'GPA', width: 'w-24', render: (s) => (s.gpa ? <Badge>{s.gpa}</Badge> : '—') },
  { key: 'targets', header: 'Target Schools', width: 'md:w-1/4', hideOnMobile: true, render: (s) => s.targetSchools ?? '—' },
  { key: 'date', header: 'Date', width: 'md:w-28', hideOnMobile: true, render: (s) => formatDate(s.submittedAt) ?? '—' },
]

export default function Students() {
  // Admin-only endpoint: the server checks the admin role before returning anything
  const { data, error, loading, reload } = useApiQuery<Record<string, unknown>[]>('/admin/students')
  const students = useMemo(() => (data ?? []).map((raw, i) => normalizeStudent(raw, String(i))), [data])
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Student | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return students
    return students.filter((s) => `${fullName(s)} ${s.email}`.toLowerCase().includes(q))
  }, [students, search])

  return (
    <AdminPage title="Students" description="Students with accounts and their intake details.">
      <Stack direction="row" collapseOnMobile gap={3} justify="between" align="center">
        <Input
          type="search"
          aria-label="Search students by name or email"
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon={<Search size={18} />}
          className="md:w-80"
        />
        <Button variant="secondary" onClick={reload} disabled={loading}>
          <RefreshCw size={16} aria-hidden="true" /> Refresh
        </Button>
      </Stack>

      {error && error.status !== 401 && (
        <Alert tone="danger">
          {error.status === 403 ? 'Your account does not have admin access.' : 'Could not load students. Please try again.'}
        </Alert>
      )}

      <DataTable
        caption="Students"
        columns={columns}
        rows={filtered}
        rowKey={(s) => s.id}
        rowLabel={(s) => `Open ${fullName(s)}`}
        onRowClick={setSelected}
        loading={loading}
        empty={search ? 'No students match your search.' : 'No students yet.'}
      />

      <StudentDetail student={selected} onClose={() => setSelected(null)} />
    </AdminPage>
  )
}
