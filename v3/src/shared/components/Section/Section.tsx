import type { HTMLAttributes } from 'react'
import type { ContainerSize } from '@/shared/types/tokens'
import { cx } from '@/shared/utils/cx'
import { Container } from '../Container/Container'

const spacingClass = { sm: 'section-sm', md: 'section-md', lg: 'section-lg' } as const
const toneClass = { default: 'bg-white', surface: 'bg-surface', primary: 'bg-primary text-white' } as const

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  /** Vertical padding — every page section uses one of these three. */
  spacing?: keyof typeof spacingClass
  /** Background band. */
  tone?: keyof typeof toneClass
  /** Thin line across the top, to separate two sections with the same background. */
  divider?: boolean
  /** Width of the inner container, or false to go full-bleed. */
  container?: ContainerSize | false
}

/**
 * A full-width page band. Pages are a list of Sections, which is what keeps
 * vertical rhythm and content width identical from page to page.
 */
export function Section({
  spacing = 'md',
  tone = 'default',
  divider = false,
  container = 'lg',
  className,
  children,
  ...rest
}: SectionProps) {
  return (
    <section
      className={cx('w-full', spacingClass[spacing], toneClass[tone], divider && 'border-t border-line-subtle', className)}
      {...rest}
    >
      {container === false ? children : <Container size={container}>{children}</Container>}
    </section>
  )
}
