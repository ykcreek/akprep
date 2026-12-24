import type { ReactNode } from 'react'

export interface PlaceholderProps {
  icon?: ReactNode
  title: string
  description: string
}

/** Dashed "coming soon / nothing here yet" panel. */
export function Placeholder({ icon, title, description }: PlaceholderProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-line-strong bg-surface px-6 py-10 text-center">
      {icon && <span className="mb-1 text-ink-muted" aria-hidden="true">{icon}</span>}
      <span className="font-label text-sm font-bold text-ink">{title}</span>
      <span className="max-w-sm text-sm text-ink-muted">{description}</span>
    </div>
  )
}
