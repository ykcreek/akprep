import type { ReactNode } from 'react'
import { Eyebrow } from '../Eyebrow/Eyebrow'
import { Text } from '../Text/Text'

export interface FeatureProps {
  title: string
  children: ReactNode
}

/** Short labeled point with an accent rule on the left (top on mobile). */
export function Feature({ title, children }: FeatureProps) {
  return (
    <div className="flex flex-col gap-1 border-t border-line-subtle pt-4 text-left md:border-t-0 md:border-l-2 md:pt-0 md:pl-4">
      <Eyebrow tone="default" size="sm" className="tracking-wide">
        {title}
      </Eyebrow>
      <Text tone="secondary">{children}</Text>
    </div>
  )
}
