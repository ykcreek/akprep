import type { FormHTMLAttributes, ReactNode } from 'react'
import type { Space } from '@/shared/types/tokens'
import { gapClass } from '@/shared/utils/classes'
import { cx } from '@/shared/utils/cx'
import { Label } from '../Label/Label'

export interface FormProps extends FormHTMLAttributes<HTMLFormElement> {
  gap?: Space
}

/** Form element with consistent spacing between fields. */
export function Form({ gap = 5, className, ...rest }: FormProps) {
  return <form className={cx('flex flex-col', gapClass[gap], className)} {...rest} />
}

export interface FieldProps {
  /** Must match the id of the input inside. */
  id: string
  label: string
  required?: boolean
  /** Help or error text shown under the input. */
  hint?: string
  children: ReactNode
}

/** Label + input + optional hint, stacked. */
export function Field({ id, label, required, hint, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      {children}
      {hint && <span className="text-xs text-ink-muted">{hint}</span>}
    </div>
  )
}
