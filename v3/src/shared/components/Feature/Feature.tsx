import type { ReactNode } from 'react'
import { Eyebrow } from '../Eyebrow/Eyebrow'
import { Text } from '../Text/Text'
import { cx } from '@/shared/utils/cx'

export interface FeatureProps {
  title: string
  children: ReactNode
  className?: string
}

/** Short labeled point with an accent rule on the left (top on mobile). */
export function Feature({ title, children, className }: FeatureProps) {
  return (
    <div
      className={cx(
        'flex flex-col gap-1 border-t border-line-subtle pt-4 text-left transition-colors duration-300 hover:border-primary md:border-t-0 md:border-l-2 md:pt-0 md:pl-4',
        className,
      )}
    >
      <Eyebrow tone="default" size="sm" className="tracking-wide">
        {title}
      </Eyebrow>
      <Text tone="secondary">{children}</Text>
    </div>
  )
}
