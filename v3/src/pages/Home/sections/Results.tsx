import { LogoWall, Section, SectionHeader, Stack, Text } from '@/shared/components'
import { images } from '@/shared/assets/images'
import { site } from '@/shared/config/site'

const acceptances = [
  { name: 'NYU Stern', src: images.schoolLogos.nyu },
  { name: 'IU Kelley', src: images.schoolLogos.kelley },
  { name: 'UVA', src: images.schoolLogos.uva },
  { name: 'Purdue', src: images.schoolLogos.purdue },
  { name: 'UPenn', src: images.schoolLogos.penn },
  { name: 'UMass Amherst', src: images.schoolLogos.umass },
  { name: 'UMich', src: images.schoolLogos.umich },
  { name: 'Vanderbilt', src: images.schoolLogos.vanderbilt },
]

export function Results() {
  return (
    <Section divider>
      <Stack gap={12}>
        <SectionHeader eyebrow="Proven Results" title="Our Community of Acceptances" lines={false} />
        <LogoWall logos={acceptances} />
        {/* Logos must never appear without this — avoids implying the schools endorse us */}
        <Text size="xs" tone="muted" align="center" measure>
          {site.affiliationDisclaimer}
        </Text>
      </Stack>
    </Section>
  )
}
