import { EmailCapture, Eyebrow, Feature, Grid, Heading, Image, Section, Split, Stack, Text } from '@/shared/components'
import { images } from '@/shared/assets/images'
import { products } from '@/shared/config/products'

const features = [
  { title: 'Essays', text: 'Tailored storytelling that captures your unique voice.' },
  { title: 'Strategies', text: 'Data-backed roadmaps for competitive transfers.' },
  { title: 'School Lists', text: 'Targeted selections based on fit and probability.' },
  { title: 'Guidance', text: 'Full support from submission to acceptance.' },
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
          <Stack gap={2} className="mx-auto w-full max-w-[26rem] md:mx-0">
            <Text weight="semibold">Free: the Transfer Application Timeline Checklist</Text>
            <EmailCapture source="hero" cta={products.checklist.cta} />
          </Stack>
          <Grid columns={2} gap={8}>
            {features.map((f) => (
              <Feature key={f.title} title={f.title}>
                {f.text}
              </Feature>
            ))}
          </Grid>
        </Stack>

        <Stack gap={3} className="mx-auto w-full max-w-[28rem]">
          <Image src={images.team.krissh} alt="Krissh Kolhatkar" ratio="4/3" radius="sm" elevated priority />
          <Stack gap={0} className="text-center">
            <Eyebrow tone="default" size="sm" className="tracking-wide">
              Krissh Kolhatkar
            </Eyebrow>
            <Text as="span" size="sm" tone="primary" italic>
              NYU Stern Class 2028
            </Text>
          </Stack>
        </Stack>
      </Split>
    </Section>
  )
}
