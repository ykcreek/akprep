import { useId, useState, type ReactNode } from 'react'
import { Plus } from 'lucide-react'
import { cx } from '@/shared/utils/cx'

export interface AccordionItem {
  question: string
  answer: ReactNode
}

export interface AccordionProps {
  items: AccordionItem[]
}

/**
 * Expandable question/answer list (FAQ): questions separated by hairline rules, a round + that turns into × when
 * open, and answers that slide open. One item open at a time; keyboard accessible.
 */
export function Accordion({ items }: AccordionProps) {
  const [open, setOpen] = useState<number | null>(null)
  const baseId = useId()

  return (
    <div className="divide-y divide-line">
      {items.map((item, i) => {
        const isOpen = open === i
        const buttonId = `${baseId}-q${i}`
        const panelId = `${baseId}-a${i}`
        return (
          <div key={item.question}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="group flex w-full cursor-pointer items-center justify-between gap-6 rounded-sm py-6 text-left text-lg font-semibold text-ink transition-colors duration-200 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary/40"
              >
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className={cx(
                    'flex size-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 motion-reduce:transition-none',
                    isOpen
                      ? 'rotate-45 border-primary bg-primary text-white'
                      : 'border-line text-primary group-hover:border-primary',
                  )}
                >
                  <Plus size={18} strokeWidth={2} />
                </span>
              </button>
            </h3>
            {/* Grid rows animate from 0fr to 1fr, so the answer slides open at its natural height */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              inert={!isOpen}
              className={cx(
                'grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none',
                isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
              )}
            >
              <div className="overflow-hidden">
                <div className="pr-4 pb-6 text-ink-secondary sm:pr-16">{item.answer}</div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
