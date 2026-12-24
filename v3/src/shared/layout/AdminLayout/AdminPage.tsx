import type { ReactNode } from 'react'
import { SectionHeader, Stack, Text } from '@/shared/components'

export interface AdminPageProps {
  title: string
  description?: string
  /** Shown under the description, e.g. a "Sample data" badge or toolbar. */
  meta?: ReactNode
  children: ReactNode
}

/** Consistent heading + spacing for every admin screen. */
export function AdminPage({ title, description, meta, children }: AdminPageProps) {
  return (
    <Stack gap={10}>
      <Stack gap={3} align="center">
        <SectionHeader title={title} level={1} />
        {description && (
          <Text tone="secondary" align="center">
            {description}
          </Text>
        )}
        {meta}
      </Stack>
      {children}
    </Stack>
  )
}
