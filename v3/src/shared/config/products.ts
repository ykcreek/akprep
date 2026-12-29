/**
 * The product ladder. To launch a product, set its `url` to the checkout link and
 * its `status` to 'live'. While it is 'presale' the site shows a waitlist button.
 *
 * For a PDF product sold through a Stripe Payment Link:
 * - upload the PDF to the private `vitaprep-pdfs` bucket (project vitaprep-api)
 * - in Stripe, give the product metadata `pdf` = the file's name, e.g. `playbook.pdf`
 * - set the Payment Link's after-payment redirect to
 *   https://vitaprep.org/thank-you/<id>?session_id={CHECKOUT_SESSION_ID}
 * The server then emails the PDF to the buyer once Stripe confirms payment.
 *
 * For the Essay Review: give its Stripe product metadata `service` = `essay-review`, and use the
 * same redirect (with {CHECKOUT_SESSION_ID}, which Stripe fills in). The buyer gets a link to the
 * essay form on screen and by email; the server checks the purchase before accepting an essay.
 *
 * The free checklist: upload it to the bucket and set CHECKLIST_PDF on the server to its name.
 */
import { site } from './site'

export type ProductId =
  | 'checklist'
  | 'teardown'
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
  // Call these transfer essays only once we have confirmed each answered its school's transfer prompt
  teardown: {
    id: 'teardown',
    name: 'NYU Stern and Vanderbilt Teardown',
    price_usd: 19,
    status: 'presale',
    cta: 'Get the teardown',
    url: 'TODO',
    audience: 'Applicants to NYU Stern or Vanderbilt who want to see how a real essay worked.',
    format: 'PDF',
    includes: [
      'Annotated real essays for NYU Stern and Vanderbilt',
      'A breakdown of each school’s current transfer prompt',
      '“What to borrow / what not to copy” notes',
      'A short outline template',
    ],
  },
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
    /** The interest form comes first; submitting it opens the booking calendar (/book) */
    url: '/interest-form',
    audience: 'Applicants who want personal help from start to finish.',
    format: `${site.pricing.packageHours} hours of 1:1 help`,
    includes: [],
  },
}

export const isOnSale = (p: Product) => p.status === 'live' && p.url !== 'TODO'
export const isFounding = (p: Product) => Boolean(p.founding_open && p.founding_price_usd)

export interface ShopItem {
  product: Product
  eyebrow: string
  title: string
  summary: string
  includes: string[]
}

/**
 * The "Start on your own" cards on the home page, in order. Delete an entry to take a product off
 * the site (its "Stuck here?" link goes too); add one to show it. A card's button reads "Buy" and
 * opens the product's checkout link once it has one (`status: 'live'` and a `url`), and
 * "Coming soon" until then. The layout centres any number of cards.
 */
export const shop: ShopItem[] = [
  {
    product: products.teardown,
    eyebrow: 'School teardown',
    title: 'NYU Stern & Vanderbilt',
    summary: 'See how real essays worked for NYU Stern and Vanderbilt.',
    includes: ['Annotated essays for both schools', 'Current prompt breakdowns', 'Borrow / don’t copy notes', 'Outline template'],
  },
  {
    product: products.playbook,
    eyebrow: 'The whole system',
    title: products.playbook.name,
    summary: products.playbook.audience,
    includes: ['Every teardown essay we have', '“Why transfer” narrative', 'Recommendations, GPA and credits', 'Worksheet, timeline and checklist'],
  },
  {
    product: products['essay-review'],
    eyebrow: 'Your draft',
    title: products['essay-review'].name,
    summary: 'Written, annotated feedback on one essay.',
    includes: ['Annotated feedback on your draft', 'Matched to your school and prompt', 'No rewriting — the essay stays yours'],
  },
]

export const inShop = (id: ProductId) => shop.some((item) => item.product.id === id)
