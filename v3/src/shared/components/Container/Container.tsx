import type { HTMLAttributes } from 'react'
import type { ContainerSize } from '@/shared/types/tokens'
import { cx } from '@/shared/utils/cx'
import type { BoxElement } from '../Box/Box'

const sizeClass: Record<ContainerSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
}

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  as?: BoxElement
  /** sm 640px (forms) · md 850px (reading) · lg 1100px (default, full layouts) */
  size?: ContainerSize
}

/** Centers content at a fixed max width with consistent side padding. */
export function Container({ as: Tag = 'div', size = 'lg', className, ...rest }: ContainerProps) {
  // box-content: the max width applies to the content, padding sits outside it
  return <Tag className={cx('mx-auto box-content page-x', sizeClass[size], className)} {...rest} />
}
