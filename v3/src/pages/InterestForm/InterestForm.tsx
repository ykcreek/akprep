import { Card, Embed, Link, Section, SectionHeader, Stack, Text } from '@/shared/components'
import { features } from '@/shared/config/features'
import { site } from '@/shared/config/site'
import { IntakeForm } from './IntakeForm'

export default function InterestForm() {
  return (
    <Section spacing="md" container="md">
      <Stack gap={8}>
        <SectionHeader title="Interest Form" level={1} />
        <Text tone="secondary" align="center" measure>
          Tell us about yourself and your goals. Once you submit, you’ll pick a time for a free intro call.
        </Text>

        {features.nativeInterestForm ? (
          <IntakeForm />
        ) : (
          <>
            <Card padding={0} className="overflow-hidden">
              <Embed src={site.embeds.interestForm} title={`${site.name} interest form`} height={1200} />
            </Card>
            {/* Notice at collection: tells people how their answers are handled */}
            <Text size="sm" tone="muted" align="center" measure>
              This form is hosted by Google Forms. We use your answers only to evaluate fit and contact you, as
              described in our <Link to="/privacy">Privacy Policy</Link>.
            </Text>
          </>
        )}

        <Text size="2xs" tone="muted" align="center" italic className="mx-auto max-w-[50rem]">
          {site.disclaimer}
        </Text>
      </Stack>
    </Section>
  )
}
