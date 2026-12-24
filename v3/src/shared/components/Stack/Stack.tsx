import type { HTMLAttributes } from 'react'
import type { Space } from '@/shared/types/tokens'
import { gapClass } from '@/shared/utils/classes'
import { cx } from '@/shared/utils/cx'
import type { BoxElement } from '../Box/Box'

const alignClass = {
  start: 'items-start', center: 'items-center', end: 'items-end', stretch: 'items-stretch', baseline: 'items-baseline',
} as const
const justifyClass = {
  start: 'justify-start', center: 'justify-center', end: 'justify-end', between: 'justify-between', around: 'justify-around',
} as const

export interface StackProps extends HTMLAttributes<HTMLElement> {
  as?: BoxElement
  direction?: 'row' | 'column'
  /** Space between children. */
  gap?: Space
  align?: keyof typeof alignClass
  justify?: keyof typeof justifyClass
  wrap?: boolean
  /** A row that stacks into a column below the md breakpoint (900px). */
  collapseOnMobile?: boolean
}

/** One-dimensional flex layout — the default way to space things out. */
export function Stack({
  as: Tag = 'div',
  direction = 'column',
  gap = 4,
  align,
  justify,
  wrap = false,
  collapseOnMobile = false,
  className,
  ...rest
}: StackProps) {
  const directionClass =
    direction === 'column' ? 'flex-col' : collapseOnMobile ? 'flex-col md:flex-row' : 'flex-row'

  return (
    <Tag
      className={cx(
        'flex min-w-0',
        directionClass,
        gapClass[gap],
        align && alignClass[align],
        justify && justifyClass[justify],
        wrap && 'flex-wrap',
        className,
      )}
      {...rest}
    />
  )
}
