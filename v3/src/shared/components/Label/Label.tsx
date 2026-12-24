import type { LabelHTMLAttributes } from 'react'
import { cx } from '@/shared/utils/cx'

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /** Required so every label is tied to its input (accessibility). */
  htmlFor: string
  required?: boolean
}

export function Label({ required = false, className, children, ...rest }: LabelProps) {
  return (
    <label className={cx('inline-block text-sm font-medium text-ink', className)} {...rest}>
      {children}
      {required && (
        <span className="text-danger" aria-hidden="true">
          {' '}*
        </span>
      )}
    </label>
  )
}
