import { cloneElement, isValidElement, type FormHTMLAttributes, type ReactElement, type ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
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

/** Error text under a field or group, with an icon so it isn't shown by color alone. */
export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <span id={id} className="flex items-start gap-1.5 text-sm text-danger">
      <CircleAlert size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
      {children}
    </span>
  )
}

interface ControlProps {
  id?: string
  invalid?: boolean
  'aria-describedby'?: string
}

export interface FieldProps {
  /** Given to the input inside, and tied to the label. */
  id: string
  label: string
  required?: boolean
  /** Help text under the input. */
  hint?: string
  /** Error under the input; also marks the input invalid. */
  error?: string
  /** One Input, Select or Textarea. Field wires up its id, error state and descriptions. */
  children: ReactElement<ControlProps>
}

/** Label + input + hint/error, stacked, with the accessibility attributes connected. */
export function Field({ id, label, required, hint, error, children }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      {isValidElement(children)
        ? cloneElement(children, { id, invalid: Boolean(error), 'aria-describedby': describedBy })
        : children}
      {hint && (
        <span id={hintId} className="text-xs text-ink-muted">
          {hint}
        </span>
      )}
      {error && errorId && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  )
}
