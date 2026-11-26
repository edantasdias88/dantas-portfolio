import { useId } from 'react'
import type { ReactNode } from 'react'
import { AccordionControl } from '@/components/AccordionControl'
import { Collapse } from '@/components/Collapse'
import { accordionEaseOut, useAccordion } from '@/lib/useAccordion'
import styles from './Accordion.module.scss'

export interface AccordionItem {
  id: string
  title: string
  description?: string
  content: ReactNode
}

interface AccordionProps {
  items: AccordionItem[]
  initialOpenId?: string | null
  scrollDuration?: number
}

export function Accordion({ items, initialOpenId = null, scrollDuration }: AccordionProps) {
  const uid = useId()
  const { openId, toggle } = useAccordion(initialOpenId, scrollDuration)
  const transition = scrollDuration === undefined ? undefined : {
    duration: scrollDuration / 1000,
    ease: accordionEaseOut,
  }

  return (
    <ul className={styles.list}>
      {items.map((item, index) => {
        const isOpen = openId === item.id
        const buttonId = `${uid}-${item.id}-button`
        const panelId = `${uid}-${item.id}-panel`

        return (
          <li key={item.id} className={styles.item} data-open={isOpen}>
            <h3 className={styles.heading}>
              <button
                id={buttonId}
                type="button"
                className={styles.trigger}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={(event) => toggle(item.id, event.currentTarget)}
              >
                <span className={styles.number} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className={styles.dash} aria-hidden="true" />
                <span className={styles.title}>{item.title}</span>
                {item.description !== undefined && (
                  <span className={styles.description}>{item.description}</span>
                )}
                <AccordionControl open={isOpen} className={styles.control} />
              </button>
            </h3>
            <Collapse open={isOpen} id={panelId} labelledBy={buttonId} transition={transition}>
              {item.content}
            </Collapse>
          </li>
        )
      })}
    </ul>
  )
}
