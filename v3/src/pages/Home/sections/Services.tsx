import { Card, Eyebrow, Heading, Link, List, ListItem, Price, Section, SectionHeader, Split, Stack, Text } from '@/shared/components'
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
                <Eyebrow>Recommended start</Eyebrow>
                <Heading level={3} size="lg" className="font-label tracking-wide uppercase">
                  {site.pricing.packageHours} Hours
                </Heading>
                <Price amount={site.pricing.packagePrice} tone="primary" smallCurrency={false} align="center" />
                <Text size="lg" tone="secondary">
                  We recommend starting with {site.pricing.packageHours} hours: at ${site.pricing.hourly}/hour, that’s $
                  {site.pricing.packagePrice}. Use them online or offline, however you need, and add hours as you go.
                </Text>
                {/* No checkout here for now: the call comes first (interest form, then booking) */}
                <Link to={products['one-on-one'].url} variant="dark" size="lg" fullWidth>
                  Book a free call
                </Link>
                <Text size="sm" tone="secondary">
                  We’ll agree on what you need on the call, before you pay anything.
                </Text>
                {/* Key purchase terms shown before payment, not only in the Terms page */}
                <Text size="2xs" tone="muted" italic>
                  By purchasing you agree to our <Link to="/terms">Terms</Link>. All sales are final; no refunds (
                  <Link to="/terms#refunds">refund policy</Link>). Under {legal.adultAge}? A parent or guardian must make
                  the purchase.
                </Text>
              </Stack>
            </Card>
          </Stack>
        </Split>
      </Stack>
    </Section>
  )
}
