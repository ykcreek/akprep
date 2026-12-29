import { Divider, Section, SectionHeader, Stack, Text, Timeline } from '@/shared/components'
import { site } from '@/shared/config/site'

const steps = [
  {
    label: 'Nov — Dec',
    title: 'Applications Open',
    description: "Portals open for the transfer cycle. It's time to gather transcripts and set up accounts.",
  },
  {
    label: 'Dec — Jan',
    title: 'Strategic Shortlisting',
    description: 'Identifying target, reach, and safety schools based on credit portability and fit.',
  },
  {
    label: 'Jan — March',
    title: 'Work With Us',
    description: 'The intensive phase: high-level essay drafting, positioning, and application finalization.',
  },
]

export function Process() {
  return (
    <Section tone="surface" spacing="lg">
      <Stack gap={16}>
        <SectionHeader title="Transfer Application Timeline" />
        <Timeline steps={steps} background="surface" />
        <Stack gap={8} align="center">
          <Divider />
          <Text size="2xs" tone="muted" align="center" italic className="mx-auto max-w-[50rem]">
            {site.disclaimer}
          </Text>
        </Stack>
      </Stack>
    </Section>
  )
}
