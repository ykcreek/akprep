import type { HTMLAttributes } from 'react'
import type { Space } from '@/shared/types/tokens'
import { paddingClass } from '@/shared/utils/classes'
import { cx } from '@/shared/utils/cx'
import type { BoxElement } from '../Box/Box'

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: BoxElement
  padding?: Space
  /** surface = light gray fill (pricing card). */
  tone?: 'default' | 'surface'
  /** Lift and purple border on hover. */
  interactive?: boolean
}

/** Bordered panel with sharp corners and a soft shadow. */
export function Card({ as: Tag = 'div', padding = 10, tone = 'default', interactive = false, className, ...rest }: CardProps) {
  return (
    <Tag
      className={cx(
        'card',
        tone === 'surface' && 'bg-surface shadow-md',
        paddingClass[padding],
        interactive && 'card-lift',
        className,
      )}
      {...rest}
    />
  )
}
