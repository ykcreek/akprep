import {
  Button,
  Card,
  EmailCapture,
  Eyebrow,
  Heading,
  Link,
  List,
  ListItem,
  Price,
  Section,
  SectionHeader,
  Split,
  Stack,
  Text,
} from '@/shared/components'
import { isFounding, isOnSale, learningOnly, products, shop, type ShopItem } from '@/shared/config/products'
import { legal, site } from '@/shared/config/site'
import { cx } from '@/shared/utils/cx'

const hourlyIncludes = [
  'Live 1-on-1 editing via Google Meet & Docs',
  'Offline tracked feedback between sessions',
  'Personal statement & supplemental essays',
  'Theme, positioning & storytelling strategy',
  'Activity spikes, resume & LOCI guidance',
  'Recommendation letter strategy',
]

/** 1:1 coaching: what's included on the left, the recommended start and the call on the right. */
function Coaching() {
  return (
    <Card id="one-on-one" padding={0} className="scroll-mt-24 overflow-hidden">
      <Split ratio="wide" gap={0} className="items-stretch! gap-y-0!">
        <Stack gap={6} className="p-8 md:p-12">
          <Stack gap={2}>
            <Eyebrow>1:1 coaching</Eyebrow>
            <Heading level={3} size="xl">
              Personal help from start to finish
            </Heading>
          </Stack>
          <Price amount={site.pricing.hourly} unit="/hour" />
          <List marker="arrow" gap={3} className="sm:columns-2 sm:gap-x-8">
            {hourlyIncludes.map((item) => (
              <ListItem key={item} className="break-inside-avoid">
                <Text as="span" tone="secondary">
                  {item}
                </Text>
              </ListItem>
            ))}
          </List>
        </Stack>

        <Stack
          gap={4}
          align="center"
          justify="center"
          className="border-t border-line bg-surface p-8 text-center md:border-t-0 md:border-l md:p-12"
        >
          <Eyebrow>Recommended start</Eyebrow>
          <Heading level={3} size="lg" className="font-label tracking-wide uppercase">
            {site.pricing.packageHours} Hours
          </Heading>
          <Price amount={site.pricing.packagePrice} tone="primary" smallCurrency={false} align="center" />
          <Text tone="secondary">
            At ${site.pricing.hourly}/hour, that’s ${site.pricing.packagePrice}. Use them online or offline, however you
            need, and add hours as you go.
          </Text>
          {/* No checkout here: the call comes first (interest form, then booking) */}
          <Link to={products['one-on-one'].url} variant="primary" size="lg" fullWidth>
            Book a free call
          </Link>
          <Text size="sm" tone="secondary">
            We’ll agree on what you need on the call, before you pay anything.
          </Text>
        </Stack>
      </Split>
    </Card>
  )
}

function ShopCard({ item }: { item: ShopItem }) {
  const { product } = item
  const founding = isFounding(product)
  return (
    <Card as="article" padding={8} interactive className="flex w-full max-w-[24rem] flex-col sm:w-[calc(50%-12px)] md:w-[calc(33.333%-16px)]">
      <Stack gap={6} className="h-full">
        <Stack gap={3} align="center" className="text-center">
          <Eyebrow>{item.eyebrow}</Eyebrow>
          <Heading level={4} size="lg" className="font-label tracking-wide uppercase">
            {item.title}
          </Heading>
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
          <Text tone="secondary">{item.summary}</Text>
        </Stack>
        <List marker="arrow" gap={3}>
          {item.includes.map((line) => (
            <ListItem key={line}>
              <Text as="span" tone="secondary">
                {line}
              </Text>
            </ListItem>
          ))}
        </List>
        <Stack gap={2} className="mt-auto">
          {isOnSale(product) ? (
            <Link href={product.url} variant="dark" size="lg" fullWidth>
              Buy
            </Link>
          ) : (
            <Button variant="secondary" size="lg" fullWidth disabled>
              Coming soon
            </Button>
          )}
          <Link to={`/resources/${product.id}`} variant="plain" className="self-center text-sm text-ink-secondary underline underline-offset-4">
            What’s inside
          </Link>
        </Stack>
      </Stack>
    </Card>
  )
}

/** Everything we offer, in one place: 1:1 coaching, then the do-it-yourself products, then the free checklist. */
export function Services() {
  return (
    <Section spacing="lg" tone="surface" id="services">
      <Stack gap={12}>
        <SectionHeader title="Our Services & Pricing" />

        <Coaching />

        {shop.length > 0 && (
          <Stack gap={8} id="teardowns" className="scroll-mt-24">
            <Stack gap={2} align="center" className="text-center">
              <Eyebrow>Start on your own</Eyebrow>
              <Heading level={3} size="lg">
                Guides and essay feedback
              </Heading>
            </Stack>
            {/* Wraps and centres, so one, two, three or more cards all sit evenly */}
            <Stack direction="row" wrap justify="center" gap={6} className={cx(shop.length === 1 && 'mx-auto')}>
              {shop.map((item) => (
                <ShopCard key={item.product.id} item={item} />
              ))}
            </Stack>
          </Stack>
        )}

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

        {/* Key purchase terms shown before payment, not only in the Terms page */}
        <Stack gap={1} align="center">
          <Text size="2xs" tone="muted" align="center" italic>
            By purchasing you agree to our <Link to="/terms">Terms</Link>. All sales are final; no refunds (
            <Link to="/terms#refunds">refund policy</Link>). Under {legal.adultAge}? A parent or guardian must make the
            purchase.
          </Text>
          {shop.length > 0 && (
            <Text size="2xs" tone="muted" align="center" italic>
              {learningOnly}
            </Text>
          )}
        </Stack>
      </Stack>
    </Section>
  )
}
