import type { HTMLAttributes } from 'react'
import type { Align, TextSize, Tone, Weight } from '@/shared/types/tokens'
import { alignClass, textSizeClass, toneClass, weightClass } from '@/shared/utils/classes'
import { cx } from '@/shared/utils/cx'

export interface TextProps extends HTMLAttributes<HTMLElement> {
  /** p for paragraphs (default), span for inline, strong/em for emphasis, small for fine print. */
  as?: 'p' | 'span' | 'strong' | 'em' | 'small'
  /** Leave unset inside a heading to inherit its size (e.g. a highlighted word). */
  size?: TextSize
  tone?: Tone
  weight?: Weight
  align?: Align
  italic?: boolean
  /** Caps line length at a comfortable reading width. */
  measure?: boolean
}

/** All body copy. */
export function Text({
  as: Tag = 'p',
  size,
  tone = 'default',
  weight,
  align,
  italic = false,
  measure = false,
  className,
  ...rest
}: TextProps) {
  return (
    <Tag
      className={cx(
        size && textSizeClass[size],
        toneClass[tone],
        weight && weightClass[weight],
        align && alignClass[align],
        italic && 'italic',
        measure && 'max-w-prose',
        measure && align === 'center' && 'mx-auto',
        className,
      )}
      {...rest}
    />
  )
}
