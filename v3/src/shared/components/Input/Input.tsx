import type { InputHTMLAttributes } from 'react'
import { cx } from '@/shared/utils/cx'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Shows the error state (red border) and sets aria-invalid. */
  invalid?: boolean
}

export function Input({ invalid = false, className, ...rest }: InputProps) {
  return <input aria-invalid={invalid || undefined} className={cx('control', className)} {...rest} />
}
