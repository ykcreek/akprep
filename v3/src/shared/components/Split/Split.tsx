import type { HTMLAttributes } from 'react'
import type { Space } from '@/shared/types/tokens'
import { gapClass } from '@/shared/utils/classes'
import { cx } from '@/shared/utils/cx'

/**
 * Column templates once side by side. Each ratio has a reversed template, so with
 * `reverse` the wide column stays with the same content (the tracks swap with it).
 */
const ratioClass = {
  /** 50 / 50 */
  equal: { normal: 'md:grid-cols-2', reversed: 'md:grid-cols-2' },
  /** Wider first column — text beside media */
  wide: { normal: 'md:grid-cols-[6fr_5fr]', reversed: 'md:grid-cols-[5fr_6fr]' },
  /** Text beside a narrow photo */
  media: { normal: 'md:grid-cols-[2fr_1fr]', reversed: 'md:grid-cols-[1fr_2fr]' },
} as const

/** The same templates, switched on the Split's own width instead of the screen's. */
const selfRatioClass = {
  equal: { normal: '@min-[50rem]:grid-cols-2', reversed: '@min-[50rem]:grid-cols-2' },
  wide: { normal: '@min-[50rem]:grid-cols-[6fr_5fr]', reversed: '@min-[50rem]:grid-cols-[5fr_6fr]' },
  media: { normal: '@min-[50rem]:grid-cols-[2fr_1fr]', reversed: '@min-[50rem]:grid-cols-[1fr_2fr]' },
} as const

const alignClass = { start: 'items-start', center: 'items-center' } as const

export interface SplitProps extends HTMLAttributes<HTMLDivElement> {
  ratio?: keyof typeof ratioClass
  gap?: Space
  align?: keyof typeof alignClass
  /** Put the second child on the left once side by side (it still comes second when stacked). */
  reverse?: boolean
  /** Go side by side based on the screen width (default) or the Split's own width (admin pages). */
  respond?: 'screen' | 'self'
}

/** Two columns side by side on wide layouts, stacked on narrow ones. Pass exactly two children. */
export function Split({
  ratio = 'equal',
  gap = 20,
  align = 'center',
  reverse = false,
  respond = 'screen',
  className,
  ...rest
}: SplitProps) {
  const templates = respond === 'self' ? selfRatioClass : ratioClass
  const split = (
    <div
      // gap sets the space between columns; gap-y-16 (after it) sets the space once stacked
      className={cx(
        'grid grid-cols-1',
        gapClass[gap],
        'gap-y-16',
        templates[ratio][reverse ? 'reversed' : 'normal'],
        alignClass[align],
        reverse && (respond === 'self' ? '@min-[50rem]:[&>*:first-child]:order-2' : 'md:[&>*:first-child]:order-2'),
        className,
      )}
      {...rest}
    />
  )

  return respond === 'self' ? <div className="@container">{split}</div> : split
}
