import { useState } from 'react'
import { cx } from '@/shared/utils/cx'

const dayLabel = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

export interface DailyPoint {
  date: string
  total: number
}

/**
 * Visits per day: one series of thin bars rising from the baseline, a recessive top gridline with
 * its value, and a tooltip on hover/focus. A hidden table carries the same numbers for screen readers.
 */
export function DailyBars({ days, label }: { days: DailyPoint[]; label: string }) {
  const [active, setActive] = useState<number | null>(null)
  const max = Math.max(1, ...days.map((d) => d.total))
  // A round top for the scale, so the gridline label reads cleanly
  const step = max <= 5 ? 1 : max <= 20 ? 5 : max <= 100 ? 10 : 50
  const top = Math.ceil(max / step) * step
  const shown = active === null ? null : days[active]
  const ticks = days.length > 1 ? [0, Math.floor((days.length - 1) / 2), days.length - 1] : [0]

  return (
    <figure className="flex flex-col gap-2">
      <div className="relative">
        {/* Gridlines: the top value and the baseline */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center gap-2" aria-hidden="true">
          <span className="text-xs text-ink-muted tabular-nums">{top}</span>
          <span className="h-px flex-1 bg-line-subtle" />
        </div>
        <div
          className="flex h-48 items-end gap-[2px] border-b border-line pt-5"
          onMouseLeave={() => setActive(null)}
          role="img"
          aria-label={`${label}: bar chart of the last ${days.length} days`}
        >
          {days.map((d, i) => (
            <button
              key={d.date}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              // The hit area is the full column; the bar inside is the mark
              className="group flex h-full min-w-0 flex-1 cursor-default items-end"
            >
              <span
                className={cx(
                  'block w-full rounded-t-[4px] transition-colors',
                  active === null || active === i ? 'bg-primary' : 'bg-primary/40',
                )}
                style={{ height: d.total ? `${Math.max(2, (d.total / top) * 100)}%` : '0' }}
              />
            </button>
          ))}
        </div>
        {shown && active !== null && (
          <div
            className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 rounded-md border border-line bg-white px-3 py-1.5 text-sm whitespace-nowrap text-ink shadow-md"
            style={{ left: `${((active + 0.5) / days.length) * 100}%` }}
          >
            <span className="font-semibold tabular-nums">{shown.total}</span>{' '}
            <span className="text-ink-secondary">
              {shown.total === 1 ? 'visit' : 'visits'} · {dayLabel(shown.date)}
            </span>
          </div>
        )}
      </div>
      <div className="relative h-4 text-xs text-ink-muted" aria-hidden="true">
        {ticks.map((i) => (
          <span
            key={i}
            className={cx('absolute', i === 0 ? 'left-0' : i === days.length - 1 ? 'right-0' : '-translate-x-1/2')}
            style={i !== 0 && i !== days.length - 1 ? { left: `${((i + 0.5) / days.length) * 100}%` } : undefined}
          >
            {dayLabel(days[i].date)}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Visits</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}>
              <td>{dayLabel(d.date)}</td>
              <td>{d.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

export interface RankedRow {
  name: string
  count: number
}

/** A ranked list with a thin bar per row: name and count in text, the bar for size at a glance. */
export function RankedBars({
  rows,
  empty,
  format = (n) => n,
  limit = 8,
}: {
  rows: RankedRow[]
  empty: string
  format?: (name: string) => string
  limit?: number
}) {
  if (rows.length === 0) return <p className="text-sm text-ink-muted">{empty}</p>
  const shown = rows.slice(0, limit)
  const rest = rows.slice(limit).reduce((sum, r) => sum + r.count, 0)
  const list = rest ? [...shown, { name: 'All others', count: rest }] : shown
  const max = Math.max(...list.map((r) => r.count))
  const total = rows.reduce((sum, r) => sum + r.count, 0)

  return (
    <ul className="flex flex-col gap-3">
      {list.map((r) => (
        <li key={r.name} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate text-ink">{r.name === 'All others' ? r.name : format(r.name)}</span>
            <span className="shrink-0 text-ink-secondary tabular-nums">
              {r.count} <span className="text-ink-muted">· {Math.round((r.count / total) * 100)}%</span>
            </span>
          </div>
          <span className="h-2 rounded-full bg-sunken" aria-hidden="true">
            <span className="block h-full rounded-full bg-primary" style={{ width: `${(r.count / max) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  )
}
