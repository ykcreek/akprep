import { useParams } from 'react-router-dom'
import { Card, EmailCapture, Link, List, ListItem, Price, Section, SectionHeader, Stack, Text } from '@/shared/components'
import { isFounding, isOnSale, learningOnly, products, type ProductId } from '@/shared/config/products'
import NotFound from '@/pages/NotFound/NotFound'

export default function ProductPage() {
  const { id } = useParams()
  // The 1:1 program is sold in the Services section, not on its own page
  if (!id || !Object.hasOwn(products, id) || id === 'one-on-one') return <NotFound />

  const product = products[id as ProductId]
  const free = product.price_usd === 0
  const founding = isFounding(product)

  return (
    <Section spacing="lg" container="sm">
      <Stack gap={8}>
        <SectionHeader title={product.name} level={1} lines={false} />
        <Card padding={8}>
          <Stack gap={6}>
            {!free && (
              <Stack gap={1} align="center">
                <Price
                  amount={founding ? product.founding_price_usd! : product.price_usd}
                  was={founding ? product.price_usd : undefined}
                  tone="primary"
                  smallCurrency={false}
                  align="center"
                />
                {founding && (
                  <Text size="sm" tone="primary" italic>
                    Founding price for the first {product.founding_limit} buyers
                  </Text>
                )}
              </Stack>
            )}
            <Stack gap={1}>
              <Text>
                <Text as="strong" weight="semibold">Who it’s for:</Text> {product.audience}
              </Text>
              <Text>
                <Text as="strong" weight="semibold">Format:</Text> {product.format}
              </Text>
            </Stack>
            <List marker="arrow" gap={3}>
              {product.includes.map((item) => (
                <ListItem key={item}>
                  <Text as="span" tone="secondary">
                    {item}
                  </Text>
                </ListItem>
              ))}
            </List>

            {free ? (
              <EmailCapture source="product" cta={product.cta} />
            ) : isOnSale(product) ? (
              <Link href={product.url} target="_self" variant="dark" size="lg" fullWidth>
                {product.cta}
              </Link>
            ) : (
              <Stack gap={3}>
                <Text tone="secondary">This isn’t on sale yet. Leave your email to join the waitlist.</Text>
                {product.id !== 'one-on-one' && <EmailCapture source="product" list={product.id} cta="Join the waitlist" />}
              </Stack>
            )}

            {product.id === 'essay-review' && (
              <Text size="sm" tone="secondary">
                After buying, you’ll get a link (on screen and by email) to send us your draft.
              </Text>
            )}

            <Text size="xs" tone="muted" italic>
              {learningOnly} See our <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link>.
            </Text>
          </Stack>
        </Card>
      </Stack>
    </Section>
  )
}
