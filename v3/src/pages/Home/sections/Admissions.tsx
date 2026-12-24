import { Box, Card, Eyebrow, Grid, Heading, List, ListItem, Section, SectionHeader, Stack, Text } from '@/shared/components'

const pillars = [
  {
    title: 'Academic Trajectory',
    points: [
      'Upward GPA trends since high school graduation',
      'Mastery of major-specific prerequisite sequences',
      'Evidence of "Intellectual Vitality" beyond the syllabus',
      'Demonstrated momentum in college-level coursework',
    ],
  },
  {
    title: 'Purposeful Narrative',
    points: [
      'Surgical explanation of the motivation to transfer',
      'Identification of specific institutional resources/faculty',
      'Alignment between target curriculum and career goals',
      'Evidence of matured academic and personal objectives',
    ],
  },
  {
    title: 'Institutional Maturity',
    points: [
      'Active engagement in current campus or work spheres',
      'Evidence of leadership and community contribution',
      'Professional maturity reflected in personal statements',
      'Ready-to-contribute mindset for the new campus',
    ],
  },
]

export function Admissions() {
  return (
    <Section tone="surface">
      <Stack gap={16}>
        <SectionHeader title="What Do Admissions Look For?" />
        <Card padding={0} className="overflow-hidden">
          <Grid columns={3} gap={0} divided>
            {pillars.map((pillar, i) => (
              <Box key={pillar.title} padding={10}>
                <Stack gap={6}>
                  <Stack gap={2}>
                    <Eyebrow>{String(i + 1).padStart(2, '0')}</Eyebrow>
                    <Heading level={3} size="lg">
                      {pillar.title}
                    </Heading>
                  </Stack>
                  <List marker="arrow" gap={3}>
                    {pillar.points.map((point) => (
                      <ListItem key={point}>
                        <Text as="span" size="sm" tone="secondary">
                          {point}
                        </Text>
                      </ListItem>
                    ))}
                  </List>
                </Stack>
              </Box>
            ))}
          </Grid>
        </Card>
      </Stack>
    </Section>
  )
}
