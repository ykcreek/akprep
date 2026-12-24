import { Eyebrow } from '../Eyebrow/Eyebrow'
import { Heading } from '../Heading/Heading'

export interface SectionHeaderProps {
  title: string
  /** Small purple label above the title. */
  eyebrow?: string
  /** Purple rules either side of the title (hidden on mobile). */
  lines?: boolean
  level?: 1 | 2
}

/** Centered section title — the same treatment on every section of every page. */
export function SectionHeader({ title, eyebrow, lines = true, level = 2 }: SectionHeaderProps) {
  const rule = lines && <span aria-hidden="true" className="hidden h-px max-w-30 flex-1 bg-primary/50 md:block" />

  return (
    <header className="flex flex-col items-center gap-2 text-center">
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <div className="flex w-full items-center justify-center gap-6">
        {rule}
        <Heading level={level} size="xl">
          {title}
        </Heading>
        {rule}
      </div>
    </header>
  )
}
