import type { ReactNode } from 'react'

export interface CardTitleProps {
  icon?: ReactNode
  children: ReactNode
}

/** Small uppercase heading with an icon and a hairline rule — tops a card or panel. */
export function CardTitle({ icon, children }: CardTitleProps) {
  return (
    <div className="flex items-center gap-3">
      <h2 className="eyebrow flex shrink-0 items-center gap-2 text-ink">
        {icon && <span aria-hidden="true" className="text-primary">{icon}</span>}
        {children}
      </h2>
      <span aria-hidden="true" className="h-px flex-1 bg-line-subtle" />
    </div>
  )
}
