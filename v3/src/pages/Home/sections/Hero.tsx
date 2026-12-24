import { Eyebrow, Feature, Grid, Heading, Image, Section, Split, Stack, Text } from '@/shared/components'
import { images } from '@/shared/assets/images'

const features = [
  { title: 'Essays', text: 'Tailored storytelling that captures your unique voice.' },
  { title: 'Strategies', text: 'Data-backed roadmaps for competitive transfers.' },
  { title: 'School Lists', text: 'Targeted selections based on fit and probability.' },
  { title: 'Guidance', text: 'Full support from submission to acceptance.' },
]

const founders = [
  { name: 'Krissh Kolhatkar', school: 'NYU Stern Class 2028', photo: images.team.krissh },
  { name: 'Arnav Raghuvanshi', school: 'NYU Stern Class 2028', photo: images.team.arnav },
]

export function Hero() {
  return (
    <Section spacing="lg">
      <Split ratio="wide">
        <Stack gap={10}>
          <Stack gap={6}>
            <Heading level={1} align="center" className="md:text-left">
              Guiding Students Into Their <Text as="span" tone="primary">Dream Schools.</Text>
            </Heading>
            <Text size="lg" tone="secondary" align="center" className="md:text-left">
              We help students craft standout transfer applications with proven, student-led systems.
            </Text>
          </Stack>
          <Grid columns={2} gap={8}>
            {features.map((f) => (
              <Feature key={f.title} title={f.title}>
                {f.text}
              </Feature>
            ))}
          </Grid>
        </Stack>

        <Grid columns={2} gap={4} respond="fixed" className="sm:gap-5">
          {founders.map((f) => (
            <Stack key={f.name} gap={3}>
              <Image src={f.photo} alt={f.name} ratio="4/3" radius="sm" elevated priority />
              <Stack gap={0} className="text-center">
                <Eyebrow tone="default" size="sm" className="tracking-wide">
                  {f.name}
                </Eyebrow>
                <Text as="span" size="sm" tone="primary" italic>
                  {f.school}
                </Text>
              </Stack>
            </Stack>
          ))}
        </Grid>
      </Split>
    </Section>
  )
}
