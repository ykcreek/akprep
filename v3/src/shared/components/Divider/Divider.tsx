import type { HTMLAttributes } from 'react'
import type { Space } from '@/shared/types/tokens'
import { marginYClass } from '@/shared/utils/classes'
import { cx } from '@/shared/utils/cx'

export interface DividerProps extends HTMLAttributes<HTMLHRElement> {
  /** Space above and below the line. */
  spacing?: Space
}

export function Divider({ spacing = 0, className, ...rest }: DividerProps) {
  return <hr className={cx('w-full border-0 border-t border-line', marginYClass[spacing], className)} {...rest} />
}
