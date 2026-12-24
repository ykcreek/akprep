import type { InputHTMLAttributes, ReactNode } from 'react'
import { cx } from '@/shared/utils/cx'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Shows the error state (red border) and sets aria-invalid. */
  invalid?: boolean
  /** Icon shown inside the field on the left (decorative). */
  icon?: ReactNode
}

export function Input({ invalid = false, icon, className, ...rest }: InputProps) {
  const input = (
    <input aria-invalid={invalid || undefined} className={cx('control', icon ? 'pl-10' : undefined, className)} {...rest} />
  )
  if (!icon) return input

  return (
    <div className="relative">
      <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted">
        {icon}
      </span>
      {input}
    </div>
  )
}
