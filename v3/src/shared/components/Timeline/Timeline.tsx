import { cx } from '@/shared/utils/cx'
import { Eyebrow } from '../Eyebrow/Eyebrow'
import { Heading } from '../Heading/Heading'
import { Text } from '../Text/Text'

export interface TimelineStep {
  /** Short date range, e.g. "Nov — Dec" */
  label: string
  title: string
  description: string
}

export interface TimelineProps {
  steps: TimelineStep[]
  /** Match the section background so the dots and labels sit cleanly on the rail. */
  background?: 'default' | 'surface'
}

/** Horizontal timeline on desktop, vertical on mobile. */
export function Timeline({ steps, background = 'default' }: TimelineProps) {
  const bg = background === 'surface' ? 'bg-surface' : 'bg-white'
  const ring = background === 'surface' ? 'ring-surface' : 'ring-white'

  return (
    <ol className="relative flex flex-col gap-12 md:flex-row md:justify-between md:gap-10 md:pt-5">
      {/* Rail */}
      <span
        aria-hidden="true"
        className="absolute top-1.5 bottom-0 left-[5px] w-px bg-line md:top-[55px] md:right-[10%] md:bottom-auto md:left-[10%] md:h-px md:w-auto"
      />

      {steps.map((step) => (
        <li
          key={step.title}
          className="relative z-10 flex flex-1 gap-6 text-left md:flex-col md:items-center md:gap-0 md:text-center"
        >
          <div className="flex shrink-0 flex-col items-center md:mb-8">
            <Eyebrow className={cx('mb-3 hidden px-3 md:block', bg)}>{step.label}</Eyebrow>
            <span
              aria-hidden="true"
              className={cx('mt-1.5 size-3 rounded-full border-2 border-primary bg-white ring-6 md:mt-0', ring)}
            />
          </div>

          <div className="flex flex-col gap-3 md:items-center">
            <Eyebrow className="md:hidden">{step.label}</Eyebrow>
            <Heading level={3} size="lg">
              {step.title}
            </Heading>
            <Text tone="secondary" size="lg" className="md:max-w-70">
              {step.description}
            </Text>
          </div>
        </li>
      ))}
    </ol>
  )
}
