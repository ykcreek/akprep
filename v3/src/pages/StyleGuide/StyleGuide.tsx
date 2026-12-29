import {
  Button,
  Card,
  Divider,
  EmailCapture,
  Eyebrow,
  Feature,
  Grid,
  Heading,
  Image,
  Input,
  Label,
  Link,
  List,
  ListItem,
  Price,
  Section,
  SectionHeader,
  Select,
  Stack,
  Text,
  Textarea,
} from '@/shared/components'
import { images } from '@/shared/assets/images'

/**
 * Every shared component on one page, at /styleguide.
 * Check here after changing a token or component to see the effect everywhere.
 */
export default function StyleGuide() {
  return (
    <>
      <Section spacing="sm" container="md">
        <Stack gap={2}>
          <Heading level={1}>Style guide</Heading>
          <Text tone="secondary">All shared components with their variants.</Text>
        </Stack>
      </Section>

      <Section spacing="sm" container="md">
        <Stack gap={6}>
          <Eyebrow tone="muted">Section header</Eyebrow>
          <SectionHeader title="With side lines" />
          <SectionHeader eyebrow="Eyebrow" title="With eyebrow, no lines" lines={false} />
        </Stack>
      </Section>

      <Section spacing="sm" container="md">
        <Stack gap={4}>
          <Eyebrow tone="muted">Headings</Eyebrow>
          <Heading level={3} size="2xl">Heading 2xl — page title</Heading>
          <Heading level={3} size="xl">Heading xl — section title</Heading>
          <Heading level={3} size="lg">Heading lg — card title</Heading>
          <Heading level={3} size="md">Heading md</Heading>
          <Heading level={3} size="sm">Heading sm</Heading>
          <Heading level={3} size="xs">Heading xs</Heading>
        </Stack>
      </Section>

      <Section spacing="sm" container="md">
        <Stack gap={3}>
          <Eyebrow tone="muted">Text</Eyebrow>
          <Text size="xl">Text xl — lead paragraphs.</Text>
          <Text size="lg" tone="secondary">Text lg secondary — intros and descriptions.</Text>
          <Text>Text md — the default for body copy.</Text>
          <Text size="sm" tone="muted">Text sm muted — captions.</Text>
          <Text size="xs" tone="muted" italic>Text xs muted italic — disclaimers.</Text>
          <Stack direction="row" gap={4} wrap>
            <Eyebrow>Eyebrow primary</Eyebrow>
            <Eyebrow tone="default">Eyebrow default</Eyebrow>
            <Eyebrow tone="muted">Eyebrow muted</Eyebrow>
          </Stack>
          <Text>
            Inline <Link to="/">internal link</Link> and <Link href="https://example.com">external link</Link>.
          </Text>
        </Stack>
      </Section>

      <Section spacing="sm" container="md">
        <Stack gap={4}>
          <Eyebrow tone="muted">Buttons & button links</Eyebrow>
          <Stack direction="row" gap={3} wrap align="center">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="dark">Dark</Button>
            <Button disabled>Disabled</Button>
          </Stack>
          <Stack direction="row" gap={3} wrap align="center">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </Stack>
          <Stack direction="row" gap={3} wrap align="center">
            <Link to="/" variant="primary">Link as primary</Link>
            <Link to="/" variant="secondary">Link as secondary</Link>
            <Link to="/" variant="dark">Link as dark</Link>
          </Stack>
        </Stack>
      </Section>

      <Section spacing="sm" container="md">
        <Stack gap={4}>
          <Eyebrow tone="muted">Lists, features & prices</Eyebrow>
          <Grid columns={3}>
            <List>
              <ListItem>Bulleted item</ListItem>
              <ListItem>Another item</ListItem>
            </List>
            <List as="ol">
              <ListItem>First step</ListItem>
              <ListItem>Second step</ListItem>
            </List>
            <List marker="arrow">
              <ListItem>Arrow item</ListItem>
              <ListItem>Another arrow</ListItem>
            </List>
          </Grid>
          <Divider spacing={4} />
          <Grid columns={2} gap={8}>
            <Feature title="Feature">Short labeled point with an accent rule.</Feature>
            <Feature title="Another">Used in the home page hero.</Feature>
          </Grid>
          <Stack direction="row" gap={12} align="center" wrap>
            <Price amount={40} unit="/hour" />
            <Price amount={200} tone="primary" smallCurrency={false} />
            <Price amount={39} was={59} tone="primary" smallCurrency={false} />
          </Stack>
        </Stack>
      </Section>

      <Section spacing="sm" container="md">
        <Stack gap={4}>
          <Eyebrow tone="muted">Cards</Eyebrow>
          <Grid columns={2}>
            <Card>
              <Text>Default card</Text>
            </Card>
            <Card tone="surface" interactive>
              <Text>Surface card, interactive — hover me</Text>
            </Card>
          </Grid>
        </Stack>
      </Section>

      <Section spacing="sm" container="md">
        <Stack gap={4}>
          <Eyebrow tone="muted">Images</Eyebrow>
          <Grid columns={3}>
            <Image src={images.team.krissh} alt="Krissh" ratio="4/3" radius="sm" elevated />
            <Image src={images.team.krissh} alt="Krissh" ratio="1/1" radius="full" />
            <Image src={images.admissions.primary} alt="Admissions" ratio="4/3" radius="md" />
          </Grid>
        </Stack>
      </Section>

      <Section spacing="sm" container="sm">
        <Stack gap={4}>
          <Eyebrow tone="muted">Form controls</Eyebrow>
          <Stack gap={2}>
            <Label htmlFor="sg-name" required>Name</Label>
            <Input id="sg-name" placeholder="Jane Doe" />
          </Stack>
          <Stack gap={2}>
            <Label htmlFor="sg-email">Email (invalid state)</Label>
            <Input id="sg-email" type="email" defaultValue="not-an-email" invalid />
          </Stack>
          <Stack gap={2}>
            <Label htmlFor="sg-plan">Plan</Label>
            <Select
              id="sg-plan"
              placeholder="Choose a plan"
              defaultValue=""
              options={[
                { value: 'hourly', label: 'Hourly' },
                { value: 'package', label: 'Vita Prep Package' },
              ]}
            />
          </Stack>
          <Stack gap={2}>
            <Label htmlFor="sg-notes">Notes</Label>
            <Textarea id="sg-notes" placeholder="Anything we should know?" />
          </Stack>
          <Button fullWidth>Submit</Button>
          <EmailCapture source="product" cta="Email signup" />
        </Stack>
      </Section>

      <Section spacing="sm" tone="surface" container="md">
        <Text tone="secondary" align="center">Section tone="surface"</Text>
      </Section>
      <Section spacing="sm" tone="primary" container="md">
        <Text tone="inverse" align="center">Section tone="primary"</Text>
      </Section>
    </>
  )
}
