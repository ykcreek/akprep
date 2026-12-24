import type { HTMLAttributes } from 'react'
import { cx } from '@/shared/utils/cx'

const toneClass = { primary: 'text-primary', default: 'text-ink', muted: 'text-ink-muted' } as const
const sizeClass = { xs: 'text-xs', sm: 'text-sm' } as const

export interface EyebrowProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: keyof typeof toneClass
  size?: keyof typeof sizeClass
}

/** Small uppercase sans label: section kickers, names, dates, numbered steps. */
export function Eyebrow({ tone = 'primary', size = 'xs', className, ...rest }: EyebrowProps) {
  return <span className={cx('eyebrow block', sizeClass[size], toneClass[tone], className)} {...rest} />
}
