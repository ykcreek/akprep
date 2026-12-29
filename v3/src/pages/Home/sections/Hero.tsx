import { Eyebrow, Feature, Grid, Heading, Image, Link, Section, Split, Stack, Text } from '@/shared/components'
import { images } from '@/shared/assets/images'
import { products } from '@/shared/config/products'

const features = [
  { title: 'Essays', text: 'Tailored storytelling that captures your unique voice.' },
  { title: 'Strategies', text: 'Data-backed roadmaps for competitive transfers.' },
  { title: 'School Lists', text: 'Targeted selections based on fit and probability.' },
  { title: 'Guidance', text: 'Full support from submission to acceptance.' },
]

const founders = [
  { name: 'Krissh Kolhatkar', photo: images.team.krissh, role: 'Founder' },
  { name: 'Arnav Raghuvanshi', photo: images.team.arnav, role: 'Former Co-Founder' },
]

export function Hero() {
  return (
    <Section spacing="lg">
      <Stack gap={16}>
        <Split ratio="wide" gap={16}>
          <Stack gap={10}>
            <Stack gap={6}>
              <Heading level={1} align="center" className="md:text-left">
                Guiding Students Into Their <Text as="span" tone="primary">Dream Schools.</Text>
              </Heading>
              <Text size="lg" tone="secondary" align="center" className="md:text-left">
                We help students craft standout transfer applications with proven, student-led systems.
              </Text>
            </Stack>
            {/* Two next steps: a call (interest form first), or the free checklist further down the page */}
            <Stack direction="row" gap={3} wrap justify="center" className="mx-auto w-full max-w-[26rem] sm:max-w-none md:justify-start">
              <Link to={products['one-on-one'].url} variant="primary" size="lg" className="w-full sm:w-auto">
                Book a free call
              </Link>
              <Link to="/#free-checklist" variant="secondary" size="lg" className="w-full sm:w-auto">
                {products.checklist.cta}
              </Link>
            </Stack>
          </Stack>

          {/* Both founders side by side, even on phones */}
          <Grid columns={2} respond="fixed" gap={5} className="mx-auto w-full max-w-[34rem] items-start">
            {founders.map((f) => (
              <Stack key={f.name} gap={3}>
                <Image src={f.photo} alt={f.name} ratio="4/3" radius="sm" elevated priority />
                <Stack gap={0} className="text-center">
                  <Eyebrow tone="default" size="sm" className="tracking-wide">
                    {f.name}
                  </Eyebrow>
                  <Text as="span" size="sm" tone="primary" italic>
                    NYU Stern Class 2028
                  </Text>
                  <Text as="span" size="sm" tone="muted">
                    {f.role}
                  </Text>
                </Stack>
              </Stack>
            ))}
          </Grid>
        </Split>

        {/* What we help with — its own full-width row under the pitch */}
        <Grid columns={4} gap={8}>
          {features.map((f) => (
            <Feature key={f.title} title={f.title}>
              {f.text}
            </Feature>
          ))}
        </Grid>
      </Stack>
    </Section>
  )
}
