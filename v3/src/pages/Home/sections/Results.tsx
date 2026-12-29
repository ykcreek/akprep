import { LogoWall, Section, SectionHeader, Stack, Text } from '@/shared/components'
import { images } from '@/shared/assets/images'
import { site } from '@/shared/config/site'

const acceptances = [
  { name: 'NYU Stern', src: images.schoolLogos.nyu },
  { name: 'IU Kelley School of Business', src: images.schoolLogos.kelley },
  { name: 'University of Virginia', src: images.schoolLogos.uva },
  { name: 'University of Michigan', src: images.schoolLogos.umich },
  { name: 'Vanderbilt University', src: images.schoolLogos.vanderbilt },
  { name: 'University of Chicago', src: images.schoolLogos.uchicago },
  { name: 'UC Berkeley', src: images.schoolLogos.berkeley },
  { name: 'Purdue University', src: images.schoolLogos.purdue },
  { name: 'Isenberg School of Management', src: images.schoolLogos.isenberg },
  { name: 'UMass Amherst', src: images.schoolLogos.umassAmherst },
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
