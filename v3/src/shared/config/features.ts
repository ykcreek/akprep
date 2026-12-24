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
   * Our own interest form instead of the embedded Google Form.
   * PREVIEW ONLY: it validates and shows the thank-you screen but is not connected
   * to the server yet, so set this back to false before deploying to the live site.
   */
  nativeInterestForm: true,
} as const
