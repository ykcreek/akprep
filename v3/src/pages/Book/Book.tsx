import { useLocation } from 'react-router-dom'
import { Card, Embed, Link, Section, SectionHeader, Stack, Text } from '@/shared/components'
import { site } from '@/shared/config/site'

/** What the interest form passes along when it sends someone here. */
export interface BookingState {
  name: string
  email: string
}

const isBookingState = (s: unknown): s is BookingState =>
  typeof s === 'object' && s !== null && typeof (s as BookingState).name === 'string' && typeof (s as BookingState).email === 'string'

/** Cal.com fills in the booking form from `name` and `email` in its URL. */
function calendarUrl(from: BookingState | null) {
  const url = new URL(site.embeds.bookingCalendarEmbed)
  if (from?.name) url.searchParams.set('name', from.name)
  if (from?.email) url.searchParams.set('email', from.email)
  return url.toString()
}

/**
 * Book a free intro call, through the Cal.com booking page shown inside the site. People normally
 * arrive here straight after the interest form; anyone who comes directly is pointed back to it.
 */
export default function Book() {
  const state: unknown = useLocation().state
  const from = isBookingState(state) ? state : null
  const firstName = from?.name.split(' ')[0]
  const contact = <Link href={`mailto:${site.contactEmail}`}>{site.contactEmail}</Link>

  return (
    <Section spacing="md" container="lg">
      <Stack gap={8}>
        <SectionHeader title={firstName ? `Thanks, ${firstName}!` : 'Book a Call'} level={1} />
        {from ? (
          <Text tone="secondary" align="center" measure>
            We’ve got your answers. Now pick a time that suits you for a free intro call, where we’ll talk through
            your transfer plans and whether the 1:1 program is a good fit.
          </Text>
        ) : (
          <Text tone="secondary" align="center" measure>
            Pick a time that suits you for a free intro call. New to Vita Prep? Fill in the{' '}
            <Link to="/interest-form">interest form</Link> first, so we can make the most of the call.
          </Text>
        )}

        {/* Cal.com centres its calendar in the frame, so the frame is sized to fit it: stacked on small
            screens (scrolls inside), side by side from md (900px) up */}
        <Card padding={0} className="h-[1000px] overflow-hidden md:h-[600px]">
          <Embed src={calendarUrl(from)} title={`Book a call with ${site.name}`} />
        </Card>

        {/* Notice at collection: who handles the details they enter */}
        <Text size="sm" tone="muted" align="center" measure>
          Booking is handled by Cal.com. We use your details only to hold the call and contact you, as described in our{' '}
          <Link to="/privacy">Privacy Policy</Link>. Calendar not loading?{' '}
          <Link href={site.embeds.bookingCalendar}>Open it in a new tab</Link> or email us at {contact}.
        </Text>
      </Stack>
    </Section>
  )
}
