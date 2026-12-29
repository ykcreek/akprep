import { cx } from '@/shared/utils/cx'

/**
 * Soft purple light drifting slowly behind a section's content. Purely decorative: put it first
 * inside a `relative isolate overflow-hidden` parent. Still when the OS asks for reduced motion.
 */
export function Glow({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cx('pointer-events-none absolute inset-0 -z-10 overflow-hidden', className)}>
      <div className="absolute -top-[20%] -left-[10%] size-[38rem] max-w-[90vw] animate-drift rounded-full bg-primary/12 blur-[110px]" />
      <div className="absolute top-[30%] -right-[15%] size-[30rem] max-w-[80vw] animate-drift rounded-full bg-night-accent/15 blur-[110px] [animation-delay:-9s]" />
      {/* A faint dot grid that fades out toward the edges */}
      <div className="absolute inset-0 bg-[radial-gradient(var(--color-line-strong)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)] bg-[size:22px_22px] opacity-60" />
    </div>
  )
}
