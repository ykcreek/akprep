import type { HTMLAttributes } from 'react'
import type { Space } from '@/shared/types/tokens'
import { gapClass } from '@/shared/utils/classes'
import { cx } from '@/shared/utils/cx'

const ratioClass = {
  /** 50 / 50 */
  equal: 'md:grid-cols-2',
  /** Wider left column — text beside media */
  wide: 'md:grid-cols-[6fr_5fr]',
} as const

const alignClass = { start: 'items-start', center: 'items-center' } as const

export interface SplitProps extends HTMLAttributes<HTMLDivElement> {
  ratio?: keyof typeof ratioClass
  gap?: Space
  align?: keyof typeof alignClass
  /** Put the second child on the left on desktop (it still comes second on mobile). */
  reverse?: boolean
}

/** Two columns side by side on desktop, stacked on mobile. Pass exactly two children. */
export function Split({ ratio = 'equal', gap = 20, align = 'center', reverse = false, className, ...rest }: SplitProps) {
  return (
    <div
      // gap sets the space between columns; gap-y-16 (after it) sets the space once stacked on mobile
      className={cx(
        'grid grid-cols-1',
        gapClass[gap],
        'gap-y-16',
        ratioClass[ratio],
        alignClass[align],
        reverse && 'md:[&>*:first-child]:order-2',
        className,
      )}
      {...rest}
    />
  )
}
