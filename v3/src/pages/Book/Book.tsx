import { Card, Embed, Link, Section, SectionHeader, Stack, Text } from '@/shared/components'
import { site } from '@/shared/config/site'

/** Book a free intro call, through the Cal.com booking page shown inside the site. */
export default function Book() {
  const contact = <Link href={`mailto:${site.contactEmail}`}>{site.contactEmail}</Link>

  return (
    <Section spacing="md" container="md">
      <Stack gap={8}>
        <SectionHeader title="Book a Call" level={1} />
        <Text tone="secondary" align="center" measure>
          Pick a time that suits you for a free intro call. We’ll talk through your transfer plans and whether the 1:1
          program is a good fit.
        </Text>

        <Card padding={0} className="overflow-hidden">
          <Embed src={site.embeds.bookingCalendarEmbed} title={`Book a call with ${site.name}`} height={760} />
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
