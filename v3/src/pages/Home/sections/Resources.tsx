import { Card, Eyebrow, Grid, Heading, Link, List, ListItem, Price, Section, SectionHeader, Stack, Text } from '@/shared/components'
import { isFounding, isOnSale, learningOnly, products, teardownIds, type Product } from '@/shared/config/products'

const cards = [
  {
    eyebrow: 'One school',
    title: 'School Teardown',
    product: products['teardown-stern'],
    summary: 'See how real essays worked for one school.',
    includes: ['2 annotated real essays per school', 'Current prompt breakdown', 'Borrow / don’t copy notes', 'Outline template'],
    links: teardownIds.map((id) => products[id]),
  },
  {
    eyebrow: 'The whole system',
    title: products.playbook.name,
    product: products.playbook,
    summary: products.playbook.audience,
    includes: ['Every teardown essay we have', '“Why transfer” narrative', 'Recommendations, GPA and credits', 'Worksheet, timeline and checklist'],
    links: [products.playbook],
  },
  {
    eyebrow: 'Your draft',
    title: products['essay-review'].name,
    product: products['essay-review'],
    summary: 'Written, annotated feedback on one essay.',
    includes: ['Annotated feedback on your draft', 'Matched to your school and prompt', 'No rewriting — the essay stays yours'],
    links: [products['essay-review']],
  },
]

const buttonText = (p: Product, many: boolean) => {
  const school = many ? p.name.replace(' Teardown', '') : ''
  if (isOnSale(p)) return many ? school : p.cta
  return many ? `${school} waitlist` : 'Join the waitlist'
}

export function Resources() {
  return (
    <Section spacing="lg" tone="surface" id="teardowns">
      <Stack gap={12}>
        <SectionHeader title="Start On Your Own" />
        <Grid columns={3} gap={6} className="mx-auto w-full max-w-[26rem] sm:grid-cols-1 md:max-w-none">
          {cards.map((card) => {
            const founding = isFounding(card.product)
            return (
              <Card key={card.title} as="article" padding={8} interactive>
                <Stack gap={6} className="h-full">
                  <Stack gap={3} align="center" className="text-center">
                    <Eyebrow>{card.eyebrow}</Eyebrow>
                    <Heading level={3} size="lg" className="font-label tracking-wide uppercase">
                      {card.title}
                    </Heading>
                    <Price
                      amount={founding ? card.product.founding_price_usd! : card.product.price_usd}
                      was={founding ? card.product.price_usd : undefined}
                      unit={card.links.length > 1 ? 'each' : undefined}
                      tone="primary"
                      smallCurrency={false}
                      align="center"
                    />
                    {founding && (
                      <Text size="sm" tone="primary" italic>
                        Founding price for the first {card.product.founding_limit} buyers
                      </Text>
                    )}
                    <Text tone="secondary">{card.summary}</Text>
                  </Stack>
                  <List marker="arrow" gap={3}>
                    {card.includes.map((item) => (
                      <ListItem key={item}>
                        <Text as="span" tone="secondary">
                          {item}
                        </Text>
                      </ListItem>
                    ))}
                  </List>
                  <Stack gap={3} className="mt-auto">
                    {card.links.map((p) => (
                      <Link key={p.id} to={`/resources/${p.id}`} variant="dark" size="lg" fullWidth>
                        {buttonText(p, card.links.length > 1)}
                      </Link>
                    ))}
                  </Stack>
                </Stack>
              </Card>
            )
          })}
        </Grid>
        <Text size="xs" tone="muted" align="center">
          {learningOnly}
        </Text>
      </Stack>
    </Section>
  )
}
