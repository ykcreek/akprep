import type { ButtonHTMLAttributes } from 'react'
import { cx } from '@/shared/utils/cx'

const variantClass = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  dark: 'btn-dark',
} as const

const sizeClass = { sm: 'btn-sm', md: 'btn-md', lg: 'btn-lg' } as const

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variantClass
  size?: keyof typeof sizeClass
  fullWidth?: boolean
}

/** Actions. For navigation that looks like a button, use <Link variant="primary">. */
export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  type = 'button',
  className,
  ...rest
}: ButtonProps) {
  return (
    <button
      // Defaults to "button" so it never submits a form by accident
      type={type}
      className={cx('btn', variantClass[variant], sizeClass[size], fullWidth && 'w-full', className)}
      {...rest}
    />
  )
}
