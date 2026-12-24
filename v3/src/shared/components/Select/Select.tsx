import type { SelectHTMLAttributes } from 'react'
import { cx } from '@/shared/utils/cx'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  options: SelectOption[]
  /** Shown as a disabled first option. */
  placeholder?: string
  invalid?: boolean
}

/** Options are passed as data, so pages never write <option> tags. */
export function Select({ options, placeholder, invalid = false, className, ...rest }: SelectProps) {
  return (
    <select aria-invalid={invalid || undefined} className={cx('control control-select', className)} {...rest}>
      {placeholder && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}
