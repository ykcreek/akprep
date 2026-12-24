import type { KeyboardEvent, ReactNode } from 'react'
import { cx } from '@/shared/utils/cx'

export interface Column<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  /** Tailwind width class, e.g. "w-24", or "md:w-1/4" to let the column fill the row on phones. */
  width?: string
  /** Hide on small screens. */
  hideOnMobile?: boolean
}

export interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  /** Makes rows clickable (and focusable with Enter/Space). */
  onRowClick?: (row: T) => void
  /** Accessible label for a clickable row, e.g. "Open Jane Doe". */
  rowLabel?: (row: T) => string
  loading?: boolean
  empty?: string
  caption: string
}

/** Table driven by column definitions, so pages never write table markup. */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
  rowLabel,
  loading = false,
  empty = 'Nothing to show.',
  caption,
}: DataTableProps<T>) {
  const onKey = (e: KeyboardEvent, row: T) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onRowClick?.(row)
    }
  }

  const hide = (c: Column<T>) => c.hideOnMobile && 'hidden md:table-cell'

  return (
    <div className="card overflow-x-auto p-0">
      <table className="w-full table-fixed border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-surface">
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cx('eyebrow border-b border-line px-4 py-3 text-ink-muted', c.width, hide(c))}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading || rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center text-sm text-ink-muted italic">
                {loading ? 'Loading…' : empty}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick && (() => onRowClick(row))}
                onKeyDown={onRowClick && ((e) => onKey(e, row))}
                tabIndex={onRowClick ? 0 : undefined}
                aria-label={rowLabel?.(row)}
                className={cx(
                  'border-b border-line-subtle last:border-b-0',
                  onRowClick && 'cursor-pointer transition-colors hover:bg-surface focus-visible:bg-primary-subtle',
                )}
              >
                {columns.map((c) => (
                  <td key={c.key} className={cx('px-4 py-3 align-top text-sm text-ink-secondary', hide(c))}>
                    <div className="truncate">{c.render(row)}</div>
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
