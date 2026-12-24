import type { InputHTMLAttributes, ReactNode } from 'react'
import { cx } from '@/shared/utils/cx'
import { FieldError } from '../Form/Form'

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string
  /** The text beside the box; may include links. */
  children: ReactNode
  error?: string
}

/** A checkbox with its label beside it — the whole label is clickable. */
export function Checkbox({ id, children, error, required, className, ...rest }: CheckboxProps) {
  const errorId = error ? `${id}-error` : undefined
  return (
    <div className={cx('flex flex-col gap-2', className)}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm text-ink-secondary">
        <input
          id={id}
          type="checkbox"
          required={required}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={errorId}
          className="mt-0.5 size-5 shrink-0 cursor-pointer accent-primary"
          {...rest}
        />
        <span>
          {children}
          {required && (
            <span className="text-danger" aria-hidden="true">
              {' '}*
            </span>
          )}
        </span>
      </label>
      {error && errorId && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  )
}
