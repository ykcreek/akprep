/**
 * On/off switches for whole areas of the site. Turning one off removes its routes
 * and links but keeps the code, so it can be switched back on later.
 */
export const features = {
  /**
   * Sign-in, the student portal (/client) and the admin area (/admin).
   * Off for now: /login, /client and /admin show the Not Found page, the header has
   * no Login button, and the Privacy Policy and Terms leave out accounts.
   */
  accounts: false,

  /**
   * The admin portal (/admin): school logos, Stripe products and checkout links, visitor and
   * subscriber numbers. Sign-in is Google accounts on the server's ADMIN_EMAILS list. Separate
   * from `accounts`, which is the student portal.
   */
  admin: true,

  /**
   * Our own interest form instead of the embedded Google Form. It posts to the
   * backend's /interest-form/submit-form, which emails the founders a CSV.
   * The backend must be deployed with that endpoint before this goes live.
   */
  nativeInterestForm: true,
} as const
