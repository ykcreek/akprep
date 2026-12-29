import { Card, Heading, Link, Section, SectionHeader, Stack, Text } from '@/shared/components'
import { inShop, products, type ProductId } from '@/shared/config/products'

// Each route points at a product; ones taken out of the shop (see products.ts) drop off too
const allRoutes: { stuck: string; id: ProductId; product: string; to: string }[] = [
  { stuck: 'The “why transfer” essay for my target school', id: 'teardown', product: 'NYU Stern and Vanderbilt Teardown', to: '/resources/teardown' },
  { stuck: 'I want the whole system', id: 'playbook', product: products.playbook.name, to: '/resources/playbook' },
  { stuck: 'I have a draft', id: 'essay-review', product: products['essay-review'].name, to: '/resources/essay-review' },
  { stuck: 'I want personal help from start to finish', id: 'one-on-one', product: products['one-on-one'].name, to: '/#one-on-one' },
]
const routes = allRoutes.filter((r) => r.id === 'one-on-one' || inShop(r.id))

export function StartHere() {
  return (
    <Section spacing="lg" id="start-here">
      <Stack gap={12}>
        <SectionHeader title="Stuck Here? Start Here" />
        {/* Wraps and centres, so it stays even when a product is taken off the site */}
        <Stack direction="row" wrap justify="center" gap={5}>
          {routes.map((r) => (
            <Link
              key={r.to}
              to={r.to}
              variant="plain"
              className="flex w-full sm:w-[calc(50%-10px)] md:w-[calc(25%-15px)]"
            >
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
        </Stack>
      </Stack>
    </Section>
  )
}
