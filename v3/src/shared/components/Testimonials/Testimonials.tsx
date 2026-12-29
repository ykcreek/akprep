import { Card } from '../Card/Card'
import { Grid } from '../Grid/Grid'
import { Section } from '../Section/Section'
import { SectionHeader } from '../SectionHeader/SectionHeader'
import { Stack } from '../Stack/Stack'
import { Text } from '../Text/Text'

export interface Testimonial {
  quote: string
  attribution: string
}

/**
 * Renders nothing while the list is empty. Only add real quotes from students who
 * have given written permission.
 */
export function Testimonials({ items }: { items: Testimonial[] }) {
  if (items.length === 0) return null

  return (
    <Section spacing="md">
      <Stack gap={10}>
        <SectionHeader title="From Our Students" />
        <Grid columns={3}>
          {items.map((t) => (
            <Card key={t.quote} padding={8}>
              <Stack gap={3}>
                <Text italic>{t.quote}</Text>
                <Text size="sm" tone="muted">
                  {t.attribution}
                </Text>
              </Stack>
            </Card>
          ))}
        </Grid>
      </Stack>
    </Section>
  )
}
