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

/*
 * Categorical colors, assigned by source (never by rank), so a source keeps its color when the
 * date range changes. Sources without a color of their own take the first slot nobody shown is using.
 */
const SLOTS = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647']
const OWN_SLOT: Record<string, number> = {
  linkedin: 0,
  google: 1,
  direct: 2,
  instagram: 3,
  email: 4,
  reddit: 5,
  chatgpt: 6,
  tiktok: 7,
}
const REST = 'Other'
const REST_COLOR = '#a1a1aa'

/**
 * A donut of how one whole splits by source: the biggest few by name, everything else as "Other".
 * Hovering a slice or its legend row shows that row's numbers in the middle.
 */
export function SourceDonut({
  rows,
  format,
  label,
  empty,
  limit = 5,
}: {
  rows: RankedRow[]
  format: (name: string) => string
  label: string
  empty: string
  limit?: number
}) {
  const [active, setActive] = useState<string | null>(null)
  const total = rows.reduce((sum, r) => sum + r.count, 0)
  if (total === 0) return <p className="text-sm text-ink-muted">{empty}</p>

  const named = rows.filter((r) => r.name !== 'other' && r.count > 0).slice(0, limit)
  const rest = total - named.reduce((sum, r) => sum + r.count, 0)
  const taken = new Set(named.map((r) => OWN_SLOT[r.name]).filter((s) => s !== undefined))
  const free = SLOTS.map((_, i) => i).filter((i) => !taken.has(i))
  const slices = named.map((r) => ({
    key: r.name,
    name: format(r.name),
    count: r.count,
    color: SLOTS[OWN_SLOT[r.name] ?? free.shift() ?? 0],
  }))
  if (rest > 0) slices.push({ key: REST, name: REST, count: rest, color: REST_COLOR })

  // Ring drawn as stroked circles: each slice is a dash, with a 2px gap of card between slices
  const radius = 70
  const around = 2 * Math.PI * radius
  const gap = slices.length > 1 ? 2 : 0
  const arcs = slices.map((s, i) => {
    const before = slices.slice(0, i).reduce((sum, p) => sum + p.count, 0)
    const length = (s.count / total) * around
    return { ...s, dash: Math.max(0.5, length - gap), offset: (before / total) * around }
  })
  const shown = slices.find((s) => s.key === active)
  const pct = (n: number) => `${Math.round((n / total) * 100)}%`

  return (
    <figure className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
      <div className="relative size-48 shrink-0" onMouseLeave={() => setActive(null)}>
        <svg viewBox="0 0 180 180" className="size-full -rotate-90" role="img" aria-label={`${label}: donut chart`}>
          {arcs.map((a) => (
            <circle
              key={a.key}
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke={a.color}
              strokeWidth={active === a.key ? 26 : 22}
              strokeDasharray={`${a.dash} ${around}`}
              strokeDashoffset={-a.offset}
              opacity={active === null || active === a.key ? 1 : 0.35}
              className="cursor-default transition-[opacity,stroke-width] duration-150"
              onMouseEnter={() => setActive(a.key)}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center" aria-hidden="true">
          <span className="font-heading text-2xl font-semibold text-ink tabular-nums">{shown ? shown.count : total}</span>
          <span className="max-w-[7rem] truncate text-xs text-ink-secondary">
            {shown ? `${shown.name} · ${pct(shown.count)}` : 'visits'}
          </span>
        </div>
      </div>

      <ul className="flex w-full min-w-0 flex-col gap-1" onMouseLeave={() => setActive(null)}>
        {slices.map((s) => (
          <li
            key={s.key}
            onMouseEnter={() => setActive(s.key)}
            className={cx(
              'flex items-center gap-3 rounded-md px-2 py-1.5 text-sm transition-colors',
              active === s.key && 'bg-sunken',
            )}
          >
            <span className="size-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: s.color }} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-ink">{s.name}</span>
            <span className="shrink-0 text-ink-secondary tabular-nums">
              {s.count} <span className="text-ink-muted">· {pct(s.count)}</span>
            </span>
          </li>
        ))}
      </ul>
    </figure>
  )
}
