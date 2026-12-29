import { Card, Heading, Link, List, ListItem, Price, Section, SectionHeader, Split, Stack, Text } from '@/shared/components'
import { products } from '@/shared/config/products'
import { legal, site } from '@/shared/config/site'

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
    <Section spacing="lg" id="one-on-one">
      <Stack gap={16}>
        <SectionHeader title="Our Services & Pricing" />
        <Split ratio="wide" align="start">
          <Stack gap={8} className="mx-auto w-full max-w-[34rem] md:max-w-none">
            <Price amount={site.pricing.hourly} unit="/hour" />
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

          <Stack gap={6} align="center" className="mx-auto w-full max-w-[34rem] md:max-w-none">
            <Card tone="surface" padding={12} interactive className="w-full text-center">
              <Stack gap={4} align="center">
                <Heading level={3} size="lg" className="font-label tracking-wide uppercase">
                  Vita Prep Package
                </Heading>
                <Price amount={site.pricing.packagePrice} tone="primary" smallCurrency={false} align="center" />
                <Text size="lg" tone="secondary">
                  {site.pricing.packageHours} Hours of online/offline time, used however you need.
                </Text>
                <Link href={site.payments.package} target="_self" variant="dark" size="lg" fullWidth>
                  Get Started
                </Link>
                <Link href={products['one-on-one'].url} variant="secondary" size="lg" fullWidth>
                  {products['one-on-one'].cta}
                </Link>
                {/* Key purchase terms shown before payment, not only in the Terms page */}
                <Text size="xs" tone="muted">
                  By purchasing you agree to our <Link to="/terms">Terms</Link>. Full refund within{' '}
                  {legal.refundWindowDays} days if no session has started (<Link to="/terms#refunds">refund policy</Link>
                  ). Under {legal.adultAge}? A parent or guardian must make the purchase.
                </Text>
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
