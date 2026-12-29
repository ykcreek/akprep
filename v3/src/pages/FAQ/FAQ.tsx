import { Accordion, Card, Eyebrow, Heading, Link, Section, SectionHeader, Split, Stack, Text } from '@/shared/components'
import { products } from '@/shared/config/products'
import { site } from '@/shared/config/site'

/** Questions in groups, each with its own heading and a jump link in the side panel. */
const groups = [
  {
    id: 'working-with-us',
    title: 'Working with us',
    items: [
      {
        question: 'What is the difference between Offline/Online Hours?',
        answer:
          'Online support includes live 1-on-1 calls via Google Meet for real-time brainstorming and guidance. Offline support covers the intensive editing, planning, and review work our strategists do independently to ensure your drafts are polished.',
      },
      {
        question: 'Do you write essays for students?',
        answer:
          'No. Our philosophy is rooted in authenticity. We coach you on structure, narrative positioning, and voice so that the final submission is your work, only at its highest potential.',
      },
      {
        question: 'How early should we start the transfer process?',
        answer:
          "Starting in your first year of college is ideal to build a strong extracurricular profile, but we also support 'rising' students on shorter timelines for the Spring and Fall cycles.",
      },
      {
        question: "What if I haven't decided which schools to apply to yet?",
        answer:
          "That is where we begin. We help you audit your current credits and career goals to build a targeted 'Shortlist' of schools where you have the highest probability of acceptance.",
      },
      {
        question: 'Can I transfer into schools other than NYU Stern?',
        answer:
          'Absolutely. While Vita Prep started at NYU Stern, our systems are built for all elite institutions including Ivy League, T-20, and top-tier public universities like UC Berkeley or UMich.',
      },
    ],
  },
  {
    id: 'pricing',
    title: 'Pricing & payments',
    items: [
      {
        question: 'How much does 1:1 help cost?',
        answer: `It’s $${site.pricing.hourly} an hour. We recommend starting with ${site.pricing.packageHours} hours ($${site.pricing.packagePrice}), which you can use online or offline however you need, and adding hours as you go.`,
      },
      {
        question: 'How do payments work?',
        answer: (
          <Text>
            Start with a free intro call: fill in the <Link to="/interest-form">interest form</Link>, then pick a time. If
            it’s a good fit, we’ll agree on your hours and send you a secure payment link before sessions begin. You can add
            hours at any point in the cycle.
          </Text>
        ),
      },
      {
        question: 'What is your refund policy?',
        answer: (
          <Text>
            All sales are final; we do not offer refunds. See our <Link to="/terms#refunds">refund policy</Link> for details.
          </Text>
        ),
      },
    ],
  },
  {
    id: 'guides',
    title: 'Guides & reviews',
    items: [
      {
        question: 'Who are the guides and reviews for?',
        answer:
          'Transfer applicants. The School Teardown is for NYU Stern and Vanderbilt applicants, the Transfer Playbook covers the whole process, and Essay Review is for students who already have a draft.',
      },
      {
        question: 'What is inside each one?',
        answer: (
          <Text>
            Each product page lists its contents: <Link to="/resources/teardown">School Teardown</Link>,{' '}
            <Link to="/resources/playbook">Transfer Playbook</Link> and <Link to="/resources/essay-review">Essay Review</Link>.
          </Text>
        ),
      },
      {
        question: 'Is this safe to use?',
        answer: (
          <Text>
            Yes, when used to learn. Never copy any essay, or part of one, into an application. Everything you submit must be
            your own work. See our <Link to="/terms#academic-integrity">academic integrity terms</Link>.
          </Text>
        ),
      },
    ],
  },
]

export default function FAQ() {
  return (
    <Section spacing="lg">
      <Stack gap={12}>
        <Stack gap={4}>
          <SectionHeader title="Frequently Asked Questions" level={1} />
          <Text tone="secondary" align="center" measure>
            How we work, what it costs and what’s in our guides. Can’t find your answer? Ask us on a free call.
          </Text>
        </Stack>

        {/* Questions on the right; on wide screens a side panel on the left jumps between groups */}
        <Split ratio="media" reverse align="start" gap={12}>
          <Stack gap={12}>
            {groups.map((g) => (
              <Stack key={g.id} id={g.id} gap={5} className="scroll-mt-24">
                <Heading level={2} size="xl">
                  {g.title}
                </Heading>
                <Accordion items={g.items} />
              </Stack>
            ))}
          </Stack>

          <Stack gap={8} className="md:sticky md:top-24">
            <Stack as="nav" gap={3} aria-label="FAQ sections" className="hidden md:flex">
              <Eyebrow>On this page</Eyebrow>
              {groups.map((g) => (
                <Link key={g.id} to={`/faq#${g.id}`} variant="subtle">
                  {g.title}
                </Link>
              ))}
            </Stack>
            <Card tone="surface" padding={8}>
              <Stack gap={4}>
                <Heading level={2} size="lg">
                  Still have questions?
                </Heading>
                <Text tone="secondary">
                  Tell us about your plans and book a free intro call, or email us at{' '}
                  <Link href={`mailto:${site.contactEmail}`}>{site.contactEmail}</Link>.
                </Text>
                <Link to={products['one-on-one'].url} variant="dark" size="lg" fullWidth>
                  Book a free call
                </Link>
              </Stack>
            </Card>
          </Stack>
        </Split>
      </Stack>
    </Section>
  )
}
