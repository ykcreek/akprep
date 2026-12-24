/**
 * Origins allowed inside an <Embed>. Content from anywhere else (for example a
 * link a student typed into a form) must not be framed, so a malicious page
 * can't be loaded inside our site.
 */
const ALLOWED_ORIGINS = ['https://docs.google.com', 'https://drive.google.com', 'https://cal.com']

export function isEmbeddable(src: string): boolean {
  try {
    return ALLOWED_ORIGINS.includes(new URL(src).origin)
  } catch {
    return false
  }
}
