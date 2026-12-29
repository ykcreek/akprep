import { BarChart3, Mail, TrendingUp, Users } from 'lucide-react'
import { Alert, Button, Card, Grid, Heading, Link, Stack, StatCard, Text } from '@/shared/components'
import { DailyBars, RankedBars, sourceName, useAdminQuery, type Overview as OverviewData } from '@/shared/admin'
import { AdminPage } from '@/shared/layout/AdminLayout/AdminPage'

const listName = (id: string) =>
  ({ checklist: 'Free checklist', teardown: 'Teardown waitlist', playbook: 'Playbook waitlist', 'essay-review': 'Essay Review waitlist' })[
    id
  ] ?? id

/** The portal's home: email-list size and the last 30 days of visits at a glance. */
export default function Overview() {
  const { data, error, loading, reload } = useAdminQuery<OverviewData>('/admin/overview')
  const subs = data?.subscribers
  const visits = data?.visits
  const dash = loading ? '…' : '—'
  const top = visits?.source.find((s) => s.name !== 'direct') ?? visits?.source[0]

  return (
    <AdminPage title="Overview" description="Your email list and site visits.">
      {error && (
        <Alert tone="danger">
          {error}{' '}
          <Button variant="ghost" size="sm" onClick={reload}>
            Try again
          </Button>
        </Alert>
      )}

      <Grid columns={4} gap={5}>
        <StatCard label="Subscribers" value={subs ? subs.total : dash} icon={<Users size={20} />} detail="Unique addresses on any list" />
        <StatCard
          label="New this week"
          value={subs ? `+${subs.new7}` : dash}
          icon={<TrendingUp size={20} />}
          tone="success"
          detail={subs ? `+${subs.new30} in the last 30 days` : undefined}
        />
        <StatCard label="Visits, 30 days" value={visits ? visits.total : dash} icon={<BarChart3 size={20} />} />
        <StatCard
          label="Top source"
          value={top ? sourceName(top.name) : dash}
          icon={<Mail size={20} />}
          tone="highlight"
          detail={top ? `${top.count} visits` : undefined}
        />
      </Grid>

      {data && !subs && <Alert tone="warning">Couldn’t read the email list from the Google Sheet just now.</Alert>}

      <Grid columns={2} gap={6}>
        <Card padding={8}>
          <Stack gap={5}>
            <Heading level={2} size="lg">
              Visits, last 30 days
            </Heading>
            {visits ? <DailyBars days={visits.days} label="Visits per day" /> : <Text tone="muted">{dash}</Text>}
            <Link to="/admin/analytics" variant="inline">
              See where they came from →
            </Link>
          </Stack>
        </Card>

        <Card padding={8}>
          <Stack gap={5}>
            <Heading level={2} size="lg">
              Email list
            </Heading>
            {subs ? (
              <>
                <RankedBars
                  rows={Object.entries(subs.lists)
                    .map(([name, count]) => ({ name, count }))
                    .sort((a, b) => b.count - a.count)}
                  format={listName}
                  empty="No signups yet."
                />
                <Text size="sm" tone="muted">
                  {subs.unsubscribed} unsubscribed and not counted. The addresses themselves are in the “Email list” tab of
                  the Google Sheet.
                </Text>
              </>
            ) : (
              <Text tone="muted">{dash}</Text>
            )}
          </Stack>
        </Card>
      </Grid>
    </AdminPage>
  )
}
