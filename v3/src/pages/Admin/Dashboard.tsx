import { useState } from 'react'
import { Calendar, ChevronRight, Circle, DollarSign, Mail, TrendingUp, Users } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardTitle,
  Embed,
  Grid,
  Link,
  List,
  ListItem,
  Overlay,
  Split,
  Stack,
  StatCard,
  Text,
} from '@/shared/components'
import { site } from '@/shared/config/site'
import { AdminPage } from '@/shared/layout/AdminLayout/AdminPage'

// Placeholder figures carried over from v2 — not connected to real data yet.
const metrics = [
  { label: 'Current Members', value: '142', icon: <Users size={20} /> },
  { label: 'New', value: '+12', icon: <TrendingUp size={20} />, tone: 'success' as const },
  { label: 'Quarterly Profit', value: '$42,850', icon: <DollarSign size={20} /> },
  { label: 'Next Appointment', value: 'Today, 4:00 PM', detail: 'Jane Doe • Strategy', icon: <Calendar size={20} />, tone: 'highlight' as const },
]

const activity = [{ text: 'New lead: Michael Chen', when: '2h ago' }]

export default function Dashboard() {
  const [calendarOpen, setCalendarOpen] = useState(false)

  return (
    <AdminPage
      title="Strategic Overview"
      description={`${site.name} performance & operations`}
      meta={<Badge tone="warning">Sample data — not connected yet</Badge>}
    >
      <Grid columns={4} gap={5} respond="self">
        {metrics.map((m) => (
          <StatCard key={m.label} {...m} />
        ))}
      </Grid>

      <Split ratio="wide" align="start" gap={10} respond="self">
        <Stack gap={5}>
          <CardTitle>Management Centers</CardTitle>
          <Grid columns={2} gap={5} respond="self">
            <Card padding={6} interactive>
              <Stack gap={4}>
                <Text as="span" weight="bold" className="flex items-center gap-2 font-label">
                  <Calendar size={16} aria-hidden="true" /> Scheduling
                </Text>
                <Text size="sm" tone="secondary">
                  View upcoming bookings and manage consultant availability.
                </Text>
                <Button variant="secondary" onClick={() => setCalendarOpen(true)}>
                  Open Scheduling <ChevronRight size={16} aria-hidden="true" />
                </Button>
              </Stack>
            </Card>
            <Card padding={6} interactive>
              <Stack gap={4}>
                <Text as="span" weight="bold" className="flex items-center gap-2 font-label">
                  <Mail size={16} aria-hidden="true" /> Inbox
                </Text>
                <Text size="sm" tone="secondary">
                  Review student inquiries and respond to active leads.
                </Text>
                {/* Gmail can't be shown inside another site, so this opens it in a new tab */}
                <Link href="https://mail.google.com/" variant="secondary">
                  Open Gmail <ChevronRight size={16} aria-hidden="true" />
                </Link>
              </Stack>
            </Card>
          </Grid>
        </Stack>

        <Stack gap={5}>
          <CardTitle>Recent Activity</CardTitle>
          <Card padding={6}>
            <List marker="none" gap={3}>
              {activity.map((a) => (
                <ListItem key={a.text} className="flex items-center justify-between gap-3">
                  <Text as="span" size="sm" className="flex items-center gap-2">
                    <Circle size={8} aria-hidden="true" className="shrink-0 fill-primary text-primary" />
                    {a.text}
                  </Text>
                  <Text as="span" size="xs" tone="muted">
                    {a.when}
                  </Text>
                </ListItem>
              ))}
            </List>
          </Card>
        </Stack>
      </Split>

      <Overlay open={calendarOpen} onClose={() => setCalendarOpen(false)} title="Scheduling — Cal.com">
        <Embed src={site.embeds.bookingCalendar} title="Booking calendar" className="min-h-[80vh]" />
      </Overlay>
    </AdminPage>
  )
}
