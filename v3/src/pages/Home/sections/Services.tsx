import { Card, Heading, Link, List, ListItem, Price, Section, SectionHeader, Split, Stack, Text } from '@/shared/components'
import { site } from '@/shared/config/site'

const hourlyIncludes = [
  'Live 1-on-1 editing via Google Meet & Docs',
  'Offline tracked feedback between sessions',
  'Personal statement & supplemental essays',
  'Theme, positioning & storytelling strategy',
  'Activity spikes, resume & LOCI guidance',
  'Recommendation letter strategy',
]

export function Services() {
  return (
    <Section spacing="lg">
      <Stack gap={16}>
        <SectionHeader title="Our Services & Pricing" />
        <Split ratio="wide" align="start">
          <Stack gap={8}>
            <Price amount={40} unit="/hour" />
            <List marker="arrow" gap={5}>
              {hourlyIncludes.map((item) => (
                <ListItem key={item}>
                  <Text as="span" size="lg" tone="secondary">
                    {item}
                  </Text>
                </ListItem>
              ))}
            </List>
          </Stack>

          <Stack gap={6} align="center">
            <Card tone="surface" padding={12} interactive className="w-full text-center">
              <Stack gap={4} align="center">
                <Heading level={3} size="lg" className="font-label tracking-wide uppercase">
                  Vita Prep Package
                </Heading>
                <Price amount={200} tone="primary" smallCurrency={false} align="center" />
                <Text size="lg" tone="secondary">
                  5 Hours of online/offline time, used however you need.
                </Text>
                <Link href={site.payments.package} target="_self" variant="dark" size="lg" fullWidth>
                  Get Started
                </Link>
              </Stack>
            </Card>
            <Text tone="primary" italic weight="medium">
              Pay by the hour going forward
            </Text>
          </Stack>
        </Split>
      </Stack>
    </Section>
  )
}
