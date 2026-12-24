import type { ReactNode } from 'react'
import { Card } from '../Card/Card'
import { Eyebrow } from '../Eyebrow/Eyebrow'
import { Heading } from '../Heading/Heading'
import { List, ListItem } from '../List/List'
import { Section } from '../Section/Section'
import { SectionHeader } from '../SectionHeader/SectionHeader'
import { Text } from '../Text/Text'

export interface DocumentProps {
  title: string
  effectiveDate: string
  /** One-paragraph introduction under the title. */
  intro?: ReactNode
  children: ReactNode
}

/** Long-form page layout for policies and other legal text. */
export function Document({ title, effectiveDate, intro, children }: DocumentProps) {
  return (
    <Section spacing="lg" container="md">
      <article className="flex flex-col gap-12">
        <div className="flex flex-col gap-4">
          <SectionHeader title={title} level={1} />
          <Text size="sm" tone="muted" align="center">
            Effective {effectiveDate}
          </Text>
          {intro && (
            <Text size="lg" tone="secondary" align="center" measure>
              {intro}
            </Text>
          )}
        </div>
        <div className="flex flex-col gap-10 text-left text-ink-secondary">{children}</div>
      </article>
    </Section>
  )
}

export interface DocumentSummaryProps {
  points: ReactNode[]
}

/** Plain-language summary box at the top of a policy. */
export function DocumentSummary({ points }: DocumentSummaryProps) {
  return (
    <Card tone="surface" padding={8}>
      <div className="flex flex-col gap-4">
        <Eyebrow>The short version</Eyebrow>
        <List marker="arrow" gap={3}>
          {points.map((point, i) => (
            <ListItem key={i}>
              <Text as="span">{point}</Text>
            </ListItem>
          ))}
        </List>
      </div>
    </Card>
  )
}

export interface DocumentSectionProps {
  /** Anchor id, so other pages can link to /terms#refunds etc. */
  id: string
  number: number
  title: string
  children: ReactNode
}

/** Numbered section of a policy. */
export function DocumentSection({ id, number, title, children }: DocumentSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-24 flex-col gap-4">
      <div className="flex items-baseline gap-3 border-b border-line-subtle pb-3">
        <Eyebrow>{String(number).padStart(2, '0')}</Eyebrow>
        <Heading level={2} size="md" id={`${id}-title`} className="text-ink">
          {title}
        </Heading>
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  )
}
