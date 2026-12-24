import type { TextareaHTMLAttributes } from 'react'
import { cx } from '@/shared/utils/cx'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
}

export function Textarea({ invalid = false, rows = 4, className, ...rest }: TextareaProps) {
  return (
    <textarea
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cx('control resize-y', className)}
      {...rest}
    />
  )
}
