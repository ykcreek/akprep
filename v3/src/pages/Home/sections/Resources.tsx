import { Card, EmailCapture, Eyebrow, Grid, Heading, Link, List, ListItem, Price, Section, SectionHeader, Split, Stack, Text } from '@/shared/components'
import { isFounding, isOnSale, learningOnly, products } from '@/shared/config/products'

const cards = [
  {
    title: 'NYU Stern & Vanderbilt',
    eyebrow: 'School teardown',
    product: products.teardown,
    summary: 'See how real essays worked for NYU Stern and Vanderbilt.',
    includes: ['Annotated essays for both schools', 'Current prompt breakdowns', 'Borrow / don’t copy notes', 'Outline template'],
  },
  {
    eyebrow: 'The whole system',
    title: products.playbook.name,
    product: products.playbook,
    summary: products.playbook.audience,
    includes: ['Every teardown essay we have', '“Why transfer” narrative', 'Recommendations, GPA and credits', 'Worksheet, timeline and checklist'],
  },
  {
    eyebrow: 'Your draft',
    title: products['essay-review'].name,
    product: products['essay-review'],
    summary: 'Written, annotated feedback on one essay.',
    includes: ['Annotated feedback on your draft', 'Matched to your school and prompt', 'No rewriting — the essay stays yours'],
  },
]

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
                    <Link to={`/resources/${card.product.id}`} variant="dark" size="lg" fullWidth>
                      {isOnSale(card.product) ? card.product.cta : 'Join the waitlist'}
                    </Link>
                  </Stack>
                </Stack>
              </Card>
            )
          })}
        </Grid>
        {/* The free first step, for anyone not ready to buy; the hero's checklist button jumps here */}
        <Card id="free-checklist" padding={8} className="scroll-mt-24 md:p-10">
          <Split ratio="equal" gap={8}>
            <Stack gap={3} className="text-center md:text-left">
              <Eyebrow>Free</Eyebrow>
              <Heading level={3} size="lg">
                {products.checklist.name}
              </Heading>
              <Text tone="secondary">
                Not sure where to start? Get the month-by-month checklist of what to do and when, free by email.
              </Text>
            </Stack>
            <Stack className="mx-auto w-full max-w-[26rem] md:mx-0 md:max-w-none">
              <EmailCapture source="router" cta={products.checklist.cta} />
            </Stack>
          </Split>
        </Card>
        <Text size="2xs" tone="muted" align="center" italic>
          {learningOnly}
        </Text>
      </Stack>
    </Section>
  )
}
