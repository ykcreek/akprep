/*
 * Prop value -> Tailwind class lookups shared by the components.
 * Class names must stay written out in full (no string building) so Tailwind can find them.
 */
import type { Align, Radius, Space, TextSize, Tone, Weight } from '@/shared/types/tokens'

export const gapClass: Record<Space, string> = {
  0: 'gap-0', 1: 'gap-1', 2: 'gap-2', 3: 'gap-3', 4: 'gap-4', 5: 'gap-5', 6: 'gap-6',
  8: 'gap-8', 10: 'gap-10', 12: 'gap-12', 16: 'gap-16', 20: 'gap-20', 24: 'gap-24',
}

export const paddingClass: Record<Space, string> = {
  0: 'p-0', 1: 'p-1', 2: 'p-2', 3: 'p-3', 4: 'p-4', 5: 'p-5', 6: 'p-6',
  8: 'p-8', 10: 'p-10', 12: 'p-12', 16: 'p-16', 20: 'p-20', 24: 'p-24',
}

export const paddingXClass: Record<Space, string> = {
  0: 'px-0', 1: 'px-1', 2: 'px-2', 3: 'px-3', 4: 'px-4', 5: 'px-5', 6: 'px-6',
  8: 'px-8', 10: 'px-10', 12: 'px-12', 16: 'px-16', 20: 'px-20', 24: 'px-24',
}

export const paddingYClass: Record<Space, string> = {
  0: 'py-0', 1: 'py-1', 2: 'py-2', 3: 'py-3', 4: 'py-4', 5: 'py-5', 6: 'py-6',
  8: 'py-8', 10: 'py-10', 12: 'py-12', 16: 'py-16', 20: 'py-20', 24: 'py-24',
}

export const marginYClass: Record<Space, string> = {
  0: 'my-0', 1: 'my-1', 2: 'my-2', 3: 'my-3', 4: 'my-4', 5: 'my-5', 6: 'my-6',
  8: 'my-8', 10: 'my-10', 12: 'my-12', 16: 'my-16', 20: 'my-20', 24: 'my-24',
}

export const textSizeClass: Record<TextSize, string> = {
  '2xs': 'text-2xs', xs: 'text-xs', sm: 'text-sm', md: 'text-md', lg: 'text-lg', xl: 'text-xl',
}

export const toneClass: Record<Tone, string> = {
  default: '',
  secondary: 'text-ink-secondary',
  muted: 'text-ink-muted',
  primary: 'text-primary',
  danger: 'text-danger',
  success: 'text-success',
  inverse: 'text-white',
}

export const weightClass: Record<Weight, string> = {
  regular: 'font-normal', medium: 'font-medium', semibold: 'font-semibold', bold: 'font-bold', black: 'font-extrabold',
}

export const alignClass: Record<Align, string> = {
  start: 'text-left', center: 'text-center', end: 'text-right',
}

export const radiusClass: Record<Radius, string> = {
  none: 'rounded-none', sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-lg', full: 'rounded-full',
}
