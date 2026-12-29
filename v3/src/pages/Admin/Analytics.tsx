import { useState } from 'react'
import { Alert, Button, Card, Field, Grid, Heading, Input, Select, Stack, Text } from '@/shared/components'
import { CopyField, DailyBars, RankedBars, SourceDonut, landingName, sourceName, useAdminQuery, type VisitSummary } from '@/shared/admin'
import { AdminPage } from '@/shared/layout/AdminLayout/AdminPage'

const RANGES = [7, 30, 90]
const SITE = 'https://vitaprep.org'
const PAGES = [
  { value: '/', label: 'Home' },
  { value: '/interest-form', label: 'Interest form' },
  { value: '/resources/playbook', label: 'Transfer Playbook' },
  { value: '/resources/teardown', label: 'School Teardown' },
  { value: '/resources/essay-review', label: 'Essay Review' },
  { value: '/about-us', label: 'About' },
  { value: '/faq', label: 'FAQ' },
]
const SOURCES = ['linkedin', 'instagram', 'tiktok', 'email', 'newsletter', 'reddit', 'other']

const tag = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)

/** Builds a link with utm_ tags, so visits from a post show up under their own name. */
function LinkBuilder() {
  const [page, setPage] = useState('/')
  const [source, setSource] = useState('linkedin')
  const [campaign, setCampaign] = useState('')

  const params = new URLSearchParams({ utm_source: source })
  if (tag(campaign)) params.set('utm_campaign', tag(campaign))
  const url = `${SITE}${page}?${params}`


  return (
    <Card padding={8}>
      <Stack gap={5}>
        <Stack gap={1}>
          <Heading level={2} size="lg">
            Tracked link for a post
          </Heading>
          <Text size="sm" tone="secondary">
            LinkedIn and most apps hide where a click came from. Share this link instead, and visits from it are counted
            under its source and campaign name.
          </Text>
        </Stack>
        <Grid columns={3} gap={4}>
          <Field id="lb-page" label="Page">
            <Select value={page} onChange={(e) => setPage(e.target.value)} options={PAGES} />
          </Field>
          <Field id="lb-source" label="Where you’re posting">
            <Select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              options={SOURCES.map((s) => ({ value: s, label: sourceName(s) === s ? s[0].toUpperCase() + s.slice(1) : sourceName(s) }))}
            />
          </Field>
          <Field id="lb-campaign" label="Campaign name (optional)" hint="e.g. krissh-transfer-post">
            <Input value={campaign} onChange={(e) => setCampaign(e.target.value)} />
          </Field>
        </Grid>
        <CopyField value={url} />
      </Stack>
    </Card>
  )
}

/** Visits by day, source, campaign and landing page. */
export default function Analytics() {
  const [days, setDays] = useState(30)
  const { data, error, loading } = useAdminQuery<VisitSummary>(`/admin/analytics?days=${days}`)

  return (
    <AdminPage
      title="Analytics"
      description="Where visitors come from. Counted without cookies; one count per visit, not per page."
      meta={
        <Stack direction="row" gap={2} role="group" aria-label="Time range">
          {RANGES.map((r) => (
            <Button key={r} size="sm" variant={r === days ? 'dark' : 'secondary'} aria-pressed={r === days} onClick={() => setDays(r)}>
              {r} days
            </Button>
          ))}
        </Stack>
      }
    >
      {error && <Alert tone="danger">{error}</Alert>}

      <Card padding={8}>
        <Stack gap={5}>
          <Stack direction="row" justify="between" align="center" wrap gap={2}>
            <Heading level={2} size="lg">
              Visits per day
            </Heading>
            <Text tone="secondary">
              {data ? (
                <>
                  <Text as="strong" weight="semibold" tone="default">
                    {data.total}
                  </Text>{' '}
                  in {days} days
                </>
              ) : loading ? (
                'Loading…'
              ) : null}
            </Text>
          </Stack>
          {data && <DailyBars days={data.days} label={`Visits per day, last ${days} days`} />}
        </Stack>
      </Card>

      <Card padding={8}>
        <Grid columns={2} gap={10}>
          <Stack gap={5}>
            <Stack gap={1}>
              <Heading level={2} size="lg">
                Where visitors came from
              </Heading>
              <Text size="sm" tone="secondary">
                A tracked link’s tag if it had one, otherwise the site that sent them.
              </Text>
            </Stack>
            {data && (
              <SourceDonut rows={data.source} format={sourceName} label={`Sources, last ${days} days`} empty="No visits yet." />
            )}
          </Stack>
          <Stack gap={5}>
            <Stack gap={1}>
              <Heading level={2} size="lg">
                Referring sites
              </Heading>
              <Text size="sm" tone="secondary">
                The exact sites that linked here. Some apps don’t say, so those visits count as direct.
              </Text>
            </Stack>
            {data && <RankedBars rows={data.referrer ?? []} empty="No visits from other sites yet." limit={6} />}
          </Stack>
        </Grid>
      </Card>

      <Grid columns={2} gap={6}>
        <Card padding={8}>
          <Stack gap={5}>
            <Heading level={2} size="lg">
              Campaigns
            </Heading>
            {data && <RankedBars rows={data.campaign} empty="No tracked links used yet. Make one below." />}
          </Stack>
        </Card>
        <Card padding={8}>
          <Stack gap={5}>
            <Heading level={2} size="lg">
              Landing pages
            </Heading>
            {data && <RankedBars rows={data.landing} format={landingName} empty="No visits yet." />}
          </Stack>
        </Card>
      </Grid>

      <LinkBuilder />
    </AdminPage>
  )
}
