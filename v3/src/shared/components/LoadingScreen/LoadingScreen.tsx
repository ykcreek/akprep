import { site } from '@/shared/config/site'

export interface LoadingScreenProps {
  message?: string
}

/** Full-height branded loader (v2 style) — shown while checking a session or loading data. */
export function LoadingScreen({ message = 'Loading…' }: LoadingScreenProps) {
  const [first, ...rest] = site.name.toUpperCase().split(' ')
  return (
    <div role="status" aria-live="polite" className="flex min-h-[60vh] flex-1 items-center justify-center">
      <div className="flex w-48 flex-col items-center gap-4">
        <span className="font-label text-xl font-bold tracking-label text-ink">
          {first}
          <span className="text-primary">{rest.join(' ')}</span>
        </span>
        <span aria-hidden="true" className="relative h-0.5 w-full overflow-hidden rounded-full bg-line-subtle">
          <span className="absolute inset-y-0 left-0 w-1/3 animate-[loading-slide_1.2s_ease-in-out_infinite] bg-primary" />
        </span>
        <span className="text-xs text-ink-muted italic">{message}</span>
      </div>
    </div>
  )
}
