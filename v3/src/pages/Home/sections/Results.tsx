import { LogoWall, Section, SectionHeader, Stack, Text } from '@/shared/components'
import { site } from '@/shared/config/site'
import { useSiteLogos } from '@/shared/utils/useSiteLogos'

export function Results() {
  const acceptances = useSiteLogos()

  return (
    <Section divider>
      <Stack gap={12}>
        <SectionHeader eyebrow="Proven Results" title="Our Community of Acceptances" lines={false} />
        <LogoWall logos={acceptances} />
        {/* Logos must never appear without this — avoids implying the schools endorse us */}
        <Text size="2xs" tone="muted" align="center" italic className="mx-auto max-w-[50rem]">
          {site.affiliationDisclaimer}
        </Text>
      </Stack>
    </Section>
  )
}
