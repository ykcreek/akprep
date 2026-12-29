import { useParams } from 'react-router-dom'
import { Alert, Card, EmailCapture, Link, Section, SectionHeader, Stack, Text } from '@/shared/components'
import { learningOnly, products, type ProductId } from '@/shared/config/products'
import NotFound from '@/pages/NotFound/NotFound'

/** Where checkout redirects after a purchase. */
export default function ThankYou() {
  const { id } = useParams()
  if (!id || !Object.hasOwn(products, id) || id === 'one-on-one' || id === 'checklist') return <NotFound />

  const product = products[id as ProductId]

  return (
    <Section spacing="lg" container="sm">
      <Stack gap={8}>
        <SectionHeader title="Thank You" level={1} />
        <Card padding={8}>
          <Stack gap={5}>
            {product.id === 'essay-review' ? (
              <>
                <Text>Next, send us your draft so we can start your review.</Text>
                <Link to="/essay-review/intake" variant="dark" size="lg" fullWidth>
                  Send my essay
                </Link>
              </>
            ) : (
              <>
                <Text>Your copy of {product.name} will be here and in your email.</Text>
                {/* Paid files must be served by the backend after it verifies the purchase, never from /public */}
                <Alert tone="warning">Preview only — delivery isn’t connected yet, so there is no download link.</Alert>
              </>
            )}
            <Text size="xs" tone="muted">
              {learningOnly}
            </Text>
          </Stack>
        </Card>
        <Stack gap={3}>
          <Text tone="secondary" align="center">
            Want the transfer timeline too?
          </Text>
          <EmailCapture source="post-purchase" cta={products.checklist.cta} />
        </Stack>
      </Stack>
    </Section>
  )
}
