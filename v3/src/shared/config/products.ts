/**
 * The product ladder. To launch a product, set its `url` to the checkout link and
 * its `status` to 'live'. While it is 'presale' the site shows a waitlist button.
 */
import { site } from './site'

export type ProductId =
  | 'checklist'
  | 'teardown-stern'
  | 'teardown-vanderbilt'
  | 'teardown-michigan'
  | 'playbook'
  | 'essay-review'
  | 'one-on-one'

export interface Product {
  id: ProductId
  name: string
  price_usd: number
  founding_price_usd?: number
  /** Turn off by hand once `founding_limit` copies have sold. */
  founding_open?: boolean
  founding_limit?: number
  status: 'presale' | 'live'
  cta: string
  /** Checkout or booking link; 'TODO' until chosen. */
  url: string
  audience: string
  format: string
  includes: string[]
}

/** Shown on every product page. */
export const learningOnly = 'For learning only; do not copy any essay into an application.'

/**
 * `essays` describes what is in the pack. Only call them transfer essays once we have
 * confirmed they answered that school's transfer prompt.
 */
function teardown(id: ProductId, school: string, essays: string): Product {
  return {
    id,
    name: `${school} Teardown`,
    price_usd: 19,
    status: 'presale',
    cta: `Get the ${school} teardown`,
    url: 'TODO',
    audience: `Applicants to ${school} who want to see how a real essay worked.`,
    format: 'PDF, 8–12 pages',
    includes: [
      essays,
      `A breakdown of ${school}’s current transfer prompt`,
      '“What to borrow / what not to copy” notes',
      'A short outline template',
    ],
  }
}

export const products: Record<ProductId, Product> = {
  checklist: {
    id: 'checklist',
    name: 'Transfer Application Timeline Checklist',
    price_usd: 0,
    status: 'presale',
    cta: 'Get the free checklist',
    url: 'TODO',
    audience: 'Anyone starting a transfer application.',
    format: 'PDF, 2–3 pages, sent by email',
    includes: [
      'A month-by-month timeline from fall to spring (confirm each school’s own deadlines)',
      'The documents you need: transcripts, recommendations, activities list, essays and fee waivers',
      'A “Stuck here? Start here” box for each stage',
    ],
  },
  'teardown-stern': teardown('teardown-stern', 'NYU Stern', '2 annotated real transfer essays'),
  'teardown-vanderbilt': teardown('teardown-vanderbilt', 'Vanderbilt', '2 annotated real essays'),
  'teardown-michigan': teardown('teardown-michigan', 'Michigan', '2 annotated real essays'),
  playbook: {
    id: 'playbook',
    name: 'The Transfer Playbook',
    price_usd: 59,
    founding_price_usd: 39,
    founding_open: true,
    founding_limit: 25,
    status: 'presale',
    cta: 'Get the Playbook',
    url: 'TODO',
    audience: 'Applicants who want the whole system in one place.',
    format: 'PDF, about 40 pages',
    includes: [
      'Every teardown essay we have',
      'The “why transfer” narrative, with examples',
      'How to ask professors for recommendations, with an email template',
      'How to explain your GPA and credits',
      'An activities-list worksheet, the timeline and a one-page application checklist',
      'Later additions as free updates',
    ],
  },
  'essay-review': {
    id: 'essay-review',
    name: 'Essay Review',
    price_usd: 79,
    status: 'presale',
    cta: 'Get my essay reviewed',
    url: 'TODO',
    audience: 'Applicants who have a draft.',
    format: 'Written, annotated feedback on one essay',
    includes: [
      'Annotated feedback on your draft',
      'Feedback matched to your target school and prompt',
      'Turnaround time confirmed before this goes on sale',
    ],
  },
  'one-on-one': {
    id: 'one-on-one',
    name: '1:1 Transfer Program',
    price_usd: site.pricing.packagePrice,
    status: 'live',
    cta: 'Book a call',
    url: site.embeds.bookingCalendar,
    audience: 'Applicants who want personal help from start to finish.',
    format: `${site.pricing.packageHours} hours of 1:1 help`,
    includes: [],
  },
}

export const teardownIds: ProductId[] = ['teardown-stern', 'teardown-vanderbilt', 'teardown-michigan']

export const isOnSale = (p: Product) => p.status === 'live' && p.url !== 'TODO'
export const isFounding = (p: Product) => Boolean(p.founding_open && p.founding_price_usd)
