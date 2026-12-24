import type { HTMLAttributes, LiHTMLAttributes } from 'react'
import type { Space } from '@/shared/types/tokens'
import { gapClass } from '@/shared/utils/classes'
import { cx } from '@/shared/utils/cx'

const markerClass = {
  bullet: 'list-disc pl-6',
  number: 'list-decimal pl-6',
  /** Purple → arrows (v2 style) */
  arrow: 'list-arrow',
  /** For lists used as layout (nav links, logo rows) */
  none: 'list-none',
} as const

export interface ListProps extends HTMLAttributes<HTMLUListElement | HTMLOListElement> {
  /** ul (default) or ol for numbered steps. */
  as?: 'ul' | 'ol'
  marker?: keyof typeof markerClass
  gap?: Space
}

export function List({ as: Tag = 'ul', marker, gap = 2, className, ...rest }: ListProps) {
  const resolvedMarker = marker ?? (Tag === 'ol' ? 'number' : 'bullet')
  return <Tag className={cx('flex flex-col', markerClass[resolvedMarker], gapClass[gap], className)} {...rest} />
}

export function ListItem({ className, ...rest }: LiHTMLAttributes<HTMLLIElement>) {
  return <li className={cx('marker:text-ink-muted', className)} {...rest} />
}
