import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Reveal } from '@/components/Reveal'
import styles from './WorkingTogether.module.scss'

const illustrations = [
  <g>
    <rect x="5" y="4" width="41" height="41" fill="#E1E2E9" />
    <rect className={styles.pace} x="29" y="24" width="21" height="21" fill="#0877FF" />
  </g>,
  <g>
    <circle cx="22" cy="26" r="21" fill="#E1E2E9" />
    <g className={styles.dialogue}>
      <circle cx="47" cy="29" r="15" fill="#0877FF" />
      <ellipse cx="38" cy="29" rx="6" ry="14" fill="#0069EF" opacity="0.3" />
    </g>
  </g>,
  <g>
    <path d="M25.5 6L51 49H0L25.5 6Z" fill="#E1E2E9" />
    <path className={styles.collaboration} d="M43 25L58 49H28L43 25Z" fill="#0877FF" />
  </g>,
  <g>
    <rect x="1" y="8" width="42" height="41" fill="#E1E2E9" />
    <circle className={styles.precision} cx="43.5" cy="9.5" r="9.5" fill="#0877FF" />
  </g>,
]

export function WorkingTogether() {
  const { t } = useTranslation()
  const items = t('working.items', { returnObjects: true })
  const sectionRef = useRef<HTMLElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting)
    })
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="como-e-trabalhar-comigo"
      className={styles.section}
      data-visible={isVisible}
      aria-labelledby="working-title"
    >
      <div className={`container ${styles.inner}`}>
        <Reveal>
          <p className="eyebrow">{t('working.eyebrow')}</p>
          <h2 id="working-title" className="section-heading">
            {t('working.title')}
          </h2>
        </Reveal>
        <ul className={styles.grid}>
          {items.map((item, i) => (
            <Reveal as="li" key={item.title} className={styles.item} delay={i * 0.06}>
              <svg className={styles.geo} width="64" height="60" viewBox="0 0 64 60" aria-hidden="true">
                {illustrations[i]}
              </svg>
              <div className={styles.content}>
                <h3 className={styles.title}>{item.title}</h3>
                <p className={styles.text}>{item.description}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
