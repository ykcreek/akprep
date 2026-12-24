/** Site-wide copy and navigation, shared by the header, footer and pages. */
export const site = {
  name: 'Vita Prep',
  disclaimer: 'Vita provides advising and coaching only; we do not guarantee admission to any institution.',
  /** Stripe Payment Links (public checkout pages — safe to ship in the frontend) */
  payments: {
    package: 'https://buy.stripe.com/14AaEXdqw12p40d5yB18c04',
  },
} as const

export interface NavItem {
  label: string
  to: string
}

export const mainNav: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about-us' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Interest Form', to: '/interest-form' },
]

export const footerNav: NavItem[] = [
  { label: 'Privacy Policy', to: '/privacy' },
  { label: 'Terms of Service', to: '/terms' },
]
