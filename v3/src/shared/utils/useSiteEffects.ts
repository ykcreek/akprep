import { useEffect } from 'react'

const ITEMS = '.card, [data-reveal-item]'

/**
 * The public site's motion (styles in styles/effects.css):
 * - sections (and blocks marked data-reveal) below the fold fade and rise into view as they're scrolled to, their cards one after another;
 * - lifting cards get a soft spotlight that follows the pointer.
 * Sections already on screen when a page opens are left alone, so nothing flashes. Skipped entirely
 * when the OS asks for reduced motion.
 */
export function useSiteEffects() {
  useEffect(() => {
    const main = document.getElementById('main')
    if (!main || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('revealed')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )

    // Pages load lazily, so look again whenever main's content changes
    const scan = () => {
      for (const block of main.querySelectorAll<HTMLElement>('section:not([data-reveal-seen]), [data-reveal]:not([data-reveal-seen])')) {
        block.dataset.revealSeen = ''
        // On screen already, or inside a block that reveals as a whole
        const box = block.getBoundingClientRect()
        const onScreen = box.top < window.innerHeight * 0.9 && box.bottom > 0
        if (onScreen || block.parentElement?.closest('.reveal')) continue
        block.classList.add('reveal')
        block.querySelectorAll<HTMLElement>(ITEMS).forEach((item, i) => {
          item.dataset.revealItem = ''
          item.style.setProperty('--reveal-i', String(Math.min(i, 6)))
        })
        observer.observe(block)
      }
    }
    // Measured a frame later, after a page change has scrolled back to the top
    let frame = 0
    const later = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(scan)
    }
    later()
    const changes = new MutationObserver(later)
    changes.observe(main, { childList: true, subtree: true })

    // One listener for every card's spotlight
    const spotlight = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest?.<HTMLElement>('.card-lift')
      if (!card) return
      const box = card.getBoundingClientRect()
      card.style.setProperty('--spot-x', `${e.clientX - box.left}px`)
      card.style.setProperty('--spot-y', `${e.clientY - box.top}px`)
    }
    main.addEventListener('pointermove', spotlight, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      changes.disconnect()
      main.removeEventListener('pointermove', spotlight)
    }
  }, [])
}
