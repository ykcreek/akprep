import { Card, EmailCapture, Grid, Heading, Link, Section, SectionHeader, Stack, Text } from '@/shared/components'
import { products } from '@/shared/config/products'

const routes = [
  { stuck: 'The “why transfer” essay for my target school', product: 'NYU Stern and Vanderbilt Teardown', to: '/resources/teardown' },
  { stuck: 'I want the whole system', product: products.playbook.name, to: '/resources/playbook' },
  { stuck: 'I have a draft', product: products['essay-review'].name, to: '/resources/essay-review' },
  { stuck: 'I want personal help from start to finish', product: products['one-on-one'].name, to: '/#one-on-one' },
]

export function StartHere() {
  return (
    <Section spacing="lg" id="start-here">
      <Stack gap={12}>
        <SectionHeader title="Stuck Here? Start Here" />
        <Grid columns={4} gap={5}>
          {routes.map((r) => (
            <Link key={r.to} to={r.to} variant="plain" className="flex">
              <Card padding={6} interactive className="w-full">
                <Stack gap={3} className="h-full">
                  <Heading level={3} size="sm">
                    {r.stuck}
                  </Heading>
                  <Text tone="primary" italic weight="medium" className="mt-auto">
                    {r.product} →
                  </Text>
                </Stack>
              </Card>
            </Link>
          ))}
        </Grid>
        <Stack gap={3} align="center" className="mx-auto w-full max-w-[26rem]">
          <Text tone="secondary" align="center">
            Not sure where you are yet? Start with the timeline.
          </Text>
          <EmailCapture source="router" cta={products.checklist.cta} />
        </Stack>
      </Stack>
    </Section>
  )
}
