import type { HTMLAttributes } from 'react'
import type { Space } from '@/shared/types/tokens'
import { gapClass } from '@/shared/utils/classes'
import { cx } from '@/shared/utils/cx'
import type { BoxElement } from '../Box/Box'

const columnsClass = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4',
} as const

/** Divided grids go straight from one column to all columns, so the dividers line up. */
const dividedColumnsClass = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-3',
  4: 'grid-cols-1 md:grid-cols-4',
} as const

export interface GridProps extends HTMLAttributes<HTMLElement> {
  as?: BoxElement
  /** Columns on desktop; fewer on smaller screens automatically. */
  columns?: keyof typeof columnsClass
  gap?: Space
  /** Thin lines between cells (vertical on desktop, horizontal on mobile). */
  divided?: boolean
}

/** Equal-width responsive grid (cards, pillars, team members). */
export function Grid({ as: Tag = 'div', columns = 3, gap = 6, divided = false, className, ...rest }: GridProps) {
  return (
    <Tag
      className={cx(
        'grid',
        divided ? dividedColumnsClass[columns] : columnsClass[columns],
        gapClass[gap],
        divided && 'divide-y divide-line-subtle md:divide-x md:divide-y-0',
        className,
      )}
      {...rest}
    />
  )
}
