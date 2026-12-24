import type { ReactNode } from 'react'
import { cx } from '@/shared/utils/cx'

const toneClass = {
  primary: 'bg-primary-subtle text-primary-hover',
  neutral: 'bg-sunken text-ink-secondary',
  success: 'bg-success-subtle text-success',
  warning: 'bg-warning-subtle text-warning',
} as const

export interface BadgeProps {
  tone?: keyof typeof toneClass
  icon?: ReactNode
  children: ReactNode
}

/** Small status pill (plan tier, GPA, "sample data"). */
export function Badge({ tone = 'primary', icon, children }: BadgeProps) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-label text-xs font-bold tracking-wide uppercase',
        toneClass[tone],
      )}
    >
      {icon}
      {children}
    </span>
  )
}
