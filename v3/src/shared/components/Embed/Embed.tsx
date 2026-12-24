import { cx } from '@/shared/utils/cx'
import { isEmbeddable } from '@/shared/utils/embed'

export interface EmbedProps {
  src: string
  /** Required: describes the frame for screen readers. */
  title: string
  /** Fixed height in px; omit to fill the parent's height. */
  height?: number
  className?: string
}

/** Sandboxed iframe for approved third-party content (Google Forms/Drive, Cal.com). Renders nothing otherwise. */
export function Embed({ src, title, height, className }: EmbedProps) {
  if (!isEmbeddable(src)) return null

  return (
    <iframe
      src={src}
      title={title}
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      // Forms and calendars need scripts, forms and popups (e.g. Google sign-in), nothing more
      sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
      height={height}
      className={cx('block w-full border-0', height === undefined && 'h-full', className)}
    />
  )
}
