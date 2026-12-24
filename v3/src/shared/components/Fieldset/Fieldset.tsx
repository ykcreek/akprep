import type { ReactNode } from 'react'
import { cx } from '@/shared/utils/cx'

export interface FieldsetProps {
  /** Section title, read out by screen readers with every field inside. */
  legend: string
  /** Optional line under the title. */
  description?: string
  /** Step number shown before the title. */
  step?: number
  children: ReactNode
  className?: string
}

/**
 * A titled group of related fields within a long form.
 * The legend floats so browsers lay it out like normal content (instead of on the border).
 */
export function Fieldset({ legend, description, step, children, className }: FieldsetProps) {
  return (
    <fieldset className={cx('m-0 min-w-0 border-0 p-0', className)}>
      <legend className="float-left mb-6 flex w-full flex-col gap-1 p-0">
        <span className="flex items-baseline gap-3">
          {step !== undefined && (
            <span aria-hidden="true" className="font-label text-sm font-bold text-primary">
              {String(step).padStart(2, '0')}
            </span>
          )}
          <span className="text-xl font-bold text-ink">{legend}</span>
        </span>
        {description && <span className="text-sm font-normal text-ink-muted">{description}</span>}
      </legend>
      <div className="clear-both flex flex-col gap-5">{children}</div>
    </fieldset>
  )
}
