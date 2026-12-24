import type { ImgHTMLAttributes } from 'react'
import type { Radius } from '@/shared/types/tokens'
import { radiusClass } from '@/shared/utils/classes'
import { cx } from '@/shared/utils/cx'

const ratioClass = {
  '1/1': 'w-full aspect-square',
  '4/3': 'w-full aspect-[4/3]',
  '3/4': 'w-full aspect-[3/4]',
  '16/9': 'w-full aspect-video',
} as const

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'alt'> {
  src: string
  /** Required. Describe the image, or pass "" if it is purely decorative. */
  alt: string
  /** Lock to an aspect ratio so layouts don't jump while images load. */
  ratio?: keyof typeof ratioClass
  fit?: 'cover' | 'contain'
  radius?: Radius
  /** Deep drop shadow (founder photos). */
  elevated?: boolean
  /** Load immediately — use for above-the-fold images like the hero or logo. */
  priority?: boolean
}

export function Image({
  ratio,
  fit = 'cover',
  radius = 'none',
  elevated = false,
  priority = false,
  className,
  ...rest
}: ImageProps) {
  return (
    <img
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      className={cx(
        'block h-auto max-w-full',
        ratio && ratioClass[ratio],
        fit === 'cover' ? 'object-cover' : 'object-contain',
        radiusClass[radius],
        elevated && 'shadow-lg',
        className,
      )}
      {...rest}
    />
  )
}
