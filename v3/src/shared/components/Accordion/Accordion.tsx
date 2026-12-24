import { useId, useState, type ReactNode } from 'react'
import { cx } from '@/shared/utils/cx'

export interface AccordionItem {
  question: string
  answer: ReactNode
}

export interface AccordionProps {
  items: AccordionItem[]
}

/** Expandable question/answer list (FAQ). One item open at a time; keyboard accessible. */
export function Accordion({ items }: AccordionProps) {
  const [open, setOpen] = useState<number | null>(null)
  const baseId = useId()

  return (
    <div className="flex flex-col gap-4">
      {items.map((item, i) => {
        const isOpen = open === i
        const buttonId = `${baseId}-q${i}`
        const panelId = `${baseId}-a${i}`
        return (
          <div
            key={item.question}
            className={cx(
              'overflow-hidden rounded-md border bg-white transition-colors duration-300 hover:border-primary',
              isOpen ? 'border-primary' : 'border-line',
            )}
          >
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 p-5 text-left font-label text-md font-bold text-ink sm:p-6 sm:text-lg"
              >
                <span>{item.question}</span>
                <span aria-hidden="true" className="text-2xl leading-none font-normal text-primary">
                  {isOpen ? '−' : '+'}
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="border-t border-line-subtle bg-surface px-5 pt-4 pb-6 text-ink-secondary sm:px-6"
            >
              {item.answer}
            </div>
          </div>
        )
      })}
    </div>
  )
}
