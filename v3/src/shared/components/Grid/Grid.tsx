import type { HTMLAttributes } from 'react'
import type { Space } from '@/shared/types/tokens'
import { gapClass } from '@/shared/utils/classes'
import { cx } from '@/shared/utils/cx'
import type { BoxElement } from '../Box/Box'

/** Columns grow with the screen width. */
const screenColumnsClass = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4',
} as const

/** Columns grow with the grid's own width — for areas narrower than the screen (admin pages beside the sidebar). */
const selfColumnsClass = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 @min-[30rem]:grid-cols-2',
  3: 'grid-cols-1 @min-[30rem]:grid-cols-2 @min-[48rem]:grid-cols-3',
  4: 'grid-cols-1 @min-[30rem]:grid-cols-2 @min-[60rem]:grid-cols-4',
} as const

/** The same number of columns at every size (e.g. two photos side by side even on phones). */
const fixedColumnsClass = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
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
  /** Columns at full width; fewer on smaller sizes automatically. */
  columns?: keyof typeof screenColumnsClass
  gap?: Space
  /**
   * What the column count responds to:
   * - `screen` (default): the viewport width
   * - `self`: the grid's own width (use inside narrow areas such as admin pages)
   * - `fixed`: never changes
   */
  respond?: 'screen' | 'self' | 'fixed'
  /** Thin lines between cells (vertical on desktop, horizontal on mobile). */
  divided?: boolean
}

/** Equal-width responsive grid (cards, pillars, team members). */
export function Grid({
  as: Tag = 'div',
  columns = 3,
  gap = 6,
  respond = 'screen',
  divided = false,
  className,
  ...rest
}: GridProps) {
  const columnsClass = divided
    ? dividedColumnsClass
    : respond === 'self'
      ? selfColumnsClass
      : respond === 'fixed'
        ? fixedColumnsClass
        : screenColumnsClass

  const grid = (
    <Tag
      className={cx(
        'grid',
        columnsClass[columns],
        gapClass[gap],
        divided && 'divide-y divide-line-subtle md:divide-x md:divide-y-0',
        className,
      )}
      {...rest}
    />
  )

  // A container query measures the parent, so `self` wraps the grid in one
  return respond === 'self' && !divided ? <div className="@container">{grid}</div> : grid
}
