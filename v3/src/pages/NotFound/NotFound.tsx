import { Heading, Link, Section, Stack, Text } from '@/shared/components'

export default function NotFound() {
  return (
    <Section spacing="lg" container="sm">
      <Stack gap={4} align="center">
        <Heading level={1} size="xl" align="center">
          Page not found
        </Heading>
        <Text tone="secondary" align="center">
          The page you're looking for doesn't exist or has moved.
        </Text>
        <Link to="/" variant="secondary">
          Back home
        </Link>
      </Stack>
    </Section>
  )
}
