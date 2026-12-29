import { Eyebrow, Feature, Glow, Grid, Heading, Image, Link, Section, Split, Stack, Text } from '@/shared/components'
import { images } from '@/shared/assets/images'
import { products } from '@/shared/config/products'
import { cx } from '@/shared/utils/cx'

const features = [
  { title: 'Essays', text: 'Tailored storytelling that captures your unique voice.' },
  { title: 'Strategies', text: 'Data-backed roadmaps for competitive transfers.' },
  { title: 'School Lists', text: 'Targeted selections based on fit and probability.' },
  { title: 'Guidance', text: 'Full support from submission to acceptance.' },
]

// One after another, after the founders' photos
const FEATURE_DELAYS = ['[animation-delay:500ms]', '[animation-delay:590ms]', '[animation-delay:680ms]', '[animation-delay:770ms]']

const founders = [
  { name: 'Krissh Kolhatkar', photo: images.team.krissh, role: 'Founder' },
  { name: 'Arnav Raghuvanshi', photo: images.team.arnav, role: 'Former Co-Founder' },
]

export function Hero() {
  return (
    <Section spacing="lg" className="relative isolate overflow-hidden">
      <Glow />
      <Stack gap={16}>
        <Split ratio="wide" gap={16}>
          <Stack gap={10}>
            <Stack gap={6}>
              <Heading level={1} align="center" className="animate-rise md:text-left">
                Guiding Students Into Their <Text as="span" tone="primary">Dream Schools.</Text>
              </Heading>
              <Text size="lg" tone="secondary" align="center" className="animate-rise [animation-delay:120ms] md:text-left">
                We help students craft standout transfer applications with proven, student-led systems.
              </Text>
            </Stack>
            {/* Two next steps: a call (interest form first), or the free checklist further down the page */}
            <Stack direction="row" gap={3} wrap justify="center" className="mx-auto w-full max-w-[26rem] animate-rise [animation-delay:240ms] sm:max-w-none md:justify-start">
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
            {founders.map((f, i) => (
              <Stack
                key={f.name}
                gap={3}
                className={cx('group animate-rise', i === 0 ? '[animation-delay:300ms]' : '[animation-delay:420ms]')}
              >
                <Image
                  src={f.photo}
                  alt={f.name}
                  ratio="4/3"
                  radius="sm"
                  elevated
                  priority
                  className="transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:rotate-[-1deg]"
                />
                <Stack gap={0} className="text-center">
                  <Eyebrow tone="default" size="sm" className="tracking-wide">
                    {f.name}
                  </Eyebrow>
                  <Text as="span" size="sm" tone="primary" italic>
                    {f.role}
                  </Text>
                </Stack>
              </Stack>
            ))}
          </Grid>
        </Split>

        {/* What we help with — its own full-width row under the pitch */}
        <Grid columns={4} gap={8}>
          {features.map((f, i) => (
            <Feature
              key={f.title}
              title={f.title}
              className={cx('animate-rise', FEATURE_DELAYS[i])}
            >
              {f.text}
            </Feature>
          ))}
        </Grid>
      </Stack>
    </Section>
  )
}
