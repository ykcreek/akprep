import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cx } from '@/shared/utils/cx'

export interface OverlayProps {
  open: boolean
  onClose: () => void
  title: string
  /** drawer = panel sliding in from the right; fullscreen = covers the page. */
  variant?: 'drawer' | 'fullscreen'
  /** Pinned to the bottom (action buttons). */
  footer?: ReactNode
  children: ReactNode
}

/**
 * Modal dialog. Closes on Escape or backdrop click, locks page scroll,
 * moves focus into the dialog and back to where it was when closed.
 */
export function Overlay({ open, onClose, title, variant = 'drawer', footer, children }: OverlayProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  // Latest onClose without re-running the effect (which would steal focus) on every render
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panelRef.current?.focus()

    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCloseRef.current()
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus()
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <div aria-hidden="true" className="absolute inset-0 bg-night/50 backdrop-blur-[2px]" onClick={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cx(
          'relative flex flex-col bg-white shadow-md outline-none',
          variant === 'drawer' ? 'h-full w-full max-w-[48rem] border-l border-line' : 'm-0 h-full w-full sm:m-4 sm:h-auto sm:rounded-sm',
        )}
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line-subtle px-5 py-4 sm:px-6">
          <h2 id={titleId} className="eyebrow text-ink-muted">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-sm"
          >
            <X size={18} aria-hidden="true" /> Close
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && (
          <div className="flex shrink-0 justify-end gap-3 border-t border-line-subtle bg-surface px-5 py-4 sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
