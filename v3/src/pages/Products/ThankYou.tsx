import { useParams } from 'react-router-dom'
import { Card, EmailCapture, Link, Section, SectionHeader, Stack, Text } from '@/shared/components'
import { learningOnly, products, type ProductId } from '@/shared/config/products'
import { site } from '@/shared/config/site'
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
                {/* The server emails the PDF once Stripe confirms payment (server/app/routes/stripe_webhook.py).
                    Paid files are never served from /public. */}
                <Text>
                  We’re emailing your copy of {product.name} to the address you used at checkout. It usually arrives
                  within a few minutes.
                </Text>
                <Text size="sm" tone="secondary">
                  Not there after 15 minutes? Check your spam folder, then email{' '}
                  <Link href={`mailto:${site.contactEmail}`} variant="inline">
                    {site.contactEmail}
                  </Link>{' '}
                  and we’ll send it again.
                </Text>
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
