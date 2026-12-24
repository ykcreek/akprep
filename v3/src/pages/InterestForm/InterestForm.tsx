import { Card, Embed, Link, Section, SectionHeader, Stack, Text } from '@/shared/components'
import { site } from '@/shared/config/site'

export default function InterestForm() {
  return (
    <Section spacing="md" container="md">
      <Stack gap={8}>
        <SectionHeader title="Interest Form" level={1} />
        <Text tone="secondary" align="center" measure>
          Tell us about yourself and your goals. We review every submission and will reach out by email.
        </Text>

        <Card padding={0} className="overflow-hidden">
          <Embed src={site.embeds.interestForm} title={`${site.name} interest form`} height={1200} />
        </Card>

        {/* Notice at collection: tells people how their answers are handled */}
        <Stack gap={2}>
          <Text size="sm" tone="muted" align="center" measure>
            This form is hosted by Google Forms. We use your answers only to evaluate fit and contact you, as described
            in our <Link to="/privacy">Privacy Policy</Link>.
          </Text>
          <Text size="xs" tone="muted" align="center" italic>
            {site.disclaimer}
          </Text>
        </Stack>
      </Stack>
    </Section>
  )
}
