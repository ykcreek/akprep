import type { ReactNode } from 'react'
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react'
import { cx } from '@/shared/utils/cx'

const toneClass = {
  danger: 'bg-danger-subtle text-danger border-danger/20',
  success: 'bg-success-subtle text-success border-success/20',
  warning: 'bg-warning-subtle text-warning border-warning/20',
  info: 'bg-primary-subtle text-primary-hover border-primary/20',
} as const

const toneIcon = { danger: AlertCircle, success: CheckCircle2, warning: TriangleAlert, info: Info } as const

export interface AlertProps {
  tone?: keyof typeof toneClass
  children: ReactNode
  className?: string
}

/** Inline message box. Errors are announced to screen readers. */
export function Alert({ tone = 'info', children, className }: AlertProps) {
  const Icon = toneIcon[tone]
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cx('flex items-start gap-3 rounded-sm border p-3 font-label text-sm', toneClass[tone], className)}
    >
      <Icon size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  )
}
