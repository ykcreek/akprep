import type { ReactNode } from 'react'
import { cx } from '@/shared/utils/cx'

export interface StatCardProps {
  label: string
  value: ReactNode
  icon?: ReactNode
  /** Small line under the value. */
  detail?: string
  tone?: 'default' | 'success' | 'highlight'
}

/** Dashboard metric tile. */
export function StatCard({ label, value, icon, detail, tone = 'default' }: StatCardProps) {
  return (
    <div className={cx('card flex items-start gap-4 p-5', tone === 'highlight' && 'border-primary bg-primary-subtle')}>
      {icon && (
        <span aria-hidden="true" className="rounded-md bg-sunken p-2.5 text-primary">
          {icon}
        </span>
      )}
      <div className="flex min-w-0 flex-col gap-1">
        <span className="eyebrow break-words text-ink-muted">{label}</span>
        <span className={cx('text-2xl font-bold', tone === 'success' ? 'text-success' : 'text-ink')}>{value}</span>
        {detail && <span className="text-sm text-ink-secondary">{detail}</span>}
      </div>
    </div>
  )
}
