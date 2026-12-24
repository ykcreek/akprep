import type { HTMLAttributes } from 'react'
import type { Align, HeadingSize, Tone, Weight } from '@/shared/types/tokens'
import { alignClass, toneClass, weightClass } from '@/shared/utils/classes'
import { cx } from '@/shared/utils/cx'

type Level = 1 | 2 | 3 | 4 | 5 | 6

const sizeClass: Record<HeadingSize, string> = {
  '2xl': 'text-4xl', // page title (hero)
  xl: 'text-3xl', // section title
  lg: 'text-2xl', // card / step title
  md: 'text-xl',
  sm: 'text-lg',
  xs: 'text-md',
}

/** Default visual size for each level — override with `size` when the design needs it. */
const defaultSize: Record<Level, HeadingSize> = { 1: '2xl', 2: 'xl', 3: 'lg', 4: 'md', 5: 'sm', 6: 'xs' }

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Semantic level (h1–h6). Use one h1 per page. */
  level?: Level
  /** Visual size, independent of level. */
  size?: HeadingSize
  tone?: Tone
  weight?: Weight
  align?: Align
}

export function Heading({ level = 2, size, tone = 'default', weight = 'bold', align, className, ...rest }: HeadingProps) {
  const Tag = `h${level}` as const
  return (
    <Tag
      className={cx(
        'font-heading tracking-tight text-balance',
        sizeClass[size ?? defaultSize[level]],
        toneClass[tone],
        weightClass[weight],
        align && alignClass[align],
        className,
      )}
      {...rest}
    />
  )
}
