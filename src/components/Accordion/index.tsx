'use client'

import { useId, useState, type ReactNode } from 'react'

type AccordionItem = {
  question: string
  answer: ReactNode
}

/** Sanfona exclusiva. O conteúdo continua no HTML gerado no servidor. */
export default function Accordion({ items }: { items: AccordionItem[] }) {
  const id = useId()
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <div className="ed-accordion">
      {items.map((item, index) => {
        const open = openIndex === index
        const triggerId = `${id}-trigger-${index}`
        const panelId = `${id}-panel-${index}`

        return (
          <div className="ed-accordion-item" key={`${item.question}-${index}`}>
            <button
              className="ed-accordion-trigger"
              id={triggerId}
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpenIndex(open ? null : index)}
            >
              {item.question}
            </button>
            <div
              className="ed-accordion-panel"
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              aria-hidden={!open}
              inert={!open}
            >
              <div className="ed-accordion-panel-inner">{item.answer}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
