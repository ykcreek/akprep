/** Site-wide copy, contact details, legal settings and navigation. */
export const site = {
  name: 'Vita Prep',
  contactEmail: 'vitaprep.service@gmail.com',

  disclaimer:
    'Vita Prep provides advising and coaching only; we do not guarantee admission to any institution. Individual results vary.',

  /** Shown wherever school names or logos appear. */
  affiliationDisclaimer:
    'Acceptances earned by past Vita Prep students. Vita Prep is an independent service and is not affiliated with, sponsored by, or endorsed by any college or university shown. All logos and names are trademarks of their respective owners.',

  /** Stripe Payment Links (public checkout pages — safe to ship in the frontend) */
  payments: {
    /** Not linked anywhere for now: the 1:1 package is paid for after the intro call */
    package: 'https://buy.stripe.com/14AaEXdqw12p40d5yB18c04',
  },

  /** Third-party pages embedded on the site (must be allowed in the Embed component) */
  embeds: {
    interestForm:
      'https://docs.google.com/forms/d/e/1FAIpQLSfnJkY0IqROOqFqPGpUpQWTioM6He9EqT9sBfAQ-X_fO-yhkA/viewform?embedded=true',
    bookingCalendar: 'https://cal.com/vita-prep/vitaprep-intro-call',
    /** The same booking page in Cal.com's embed mode, shown on /book */
    bookingCalendarEmbed: 'https://cal.com/vita-prep/vitaprep-intro-call?embed=true',
  },

  pricing: {
    hourly: 40,
    packagePrice: 200,
    packageHours: 5,
  },
} as const

/**
 * Settings the legal pages depend on. Changing any of these changes what the
 * Terms and Privacy Policy promise — update `effectiveDate` whenever you do.
 */
export const legal = {
  effectiveDate: 'December 29, 2026',
  governingState: 'New Jersey',
  minimumAge: 13,
  adultAge: 18,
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
  { label: 'Refund Policy', to: '/terms#refunds' },
  { label: 'Accessibility', to: '/accessibility' },
]
