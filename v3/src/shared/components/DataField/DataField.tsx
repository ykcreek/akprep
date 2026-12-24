import type { ReactNode } from 'react'
import { cx } from '@/shared/utils/cx'

export interface DataFieldProps {
  label: string
  children: ReactNode
  /** Emphasize the value (purple, larger). */
  highlight?: boolean
  /** Draw as a bordered tile. */
  boxed?: boolean
}

/** A labeled value: profile details, student records. */
export function DataField({ label, children, highlight = false, boxed = false }: DataFieldProps) {
  return (
    <div className={cx('flex min-w-0 flex-col gap-1', boxed && 'rounded-sm border border-line bg-white p-4')}>
      <dt className="eyebrow text-ink-muted">{label}</dt>
      <dd className={cx('break-words text-ink', highlight && 'text-xl font-bold text-primary')}>{children}</dd>
    </div>
  )
}

export interface DataListProps {
  children: ReactNode
  columns?: 1 | 2 | 3
}

/** Wraps DataFields in a description list, in 1–3 columns. */
export function DataList({ children, columns = 1 }: DataListProps) {
  const cols = { 1: 'grid-cols-1', 2: 'grid-cols-1 sm:grid-cols-2', 3: 'grid-cols-1 sm:grid-cols-3' }[columns]
  return <dl className={cx('grid gap-5', cols)}>{children}</dl>
}
