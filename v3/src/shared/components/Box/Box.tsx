import type { HTMLAttributes } from 'react'
import type { Space } from '@/shared/types/tokens'
import { paddingClass, paddingXClass, paddingYClass } from '@/shared/utils/classes'
import { cx } from '@/shared/utils/cx'

export type BoxElement = 'div' | 'section' | 'article' | 'aside' | 'header' | 'footer' | 'main' | 'nav'

export interface BoxProps extends HTMLAttributes<HTMLElement> {
  /** Which HTML element to render. Pick the semantic one. */
  as?: BoxElement
  padding?: Space
  paddingX?: Space
  paddingY?: Space
}

/** Generic block element (div / section / nav …) with token-based padding. */
export function Box({ as: Tag = 'div', padding, paddingX, paddingY, className, ...rest }: BoxProps) {
  return (
    <Tag
      className={cx(
        padding !== undefined && paddingClass[padding],
        paddingX !== undefined && paddingXClass[paddingX],
        paddingY !== undefined && paddingYClass[paddingY],
        className,
      )}
      {...rest}
    />
  )
}
