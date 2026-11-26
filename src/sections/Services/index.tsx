import { BadgeList } from '@/components/BadgeList'
import { useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import experienceAudit from '@/assets/images/experience-audit.jpg'
import brandsIdentity from '@/assets/images/brands-identity.jpg'
import iruasMockup from '@/assets/projects/iruas/iruas-mockup.webp'
import websitesDesktop from '@/assets/images/websites-desktop.jpg'
import { Accordion } from '@/components/Accordion'
import { Reveal } from '@/components/Reveal'
import { linkedServices, services } from '@/data/services'
import styles from './Services.module.scss'

const MEDIA = {
  iruas: { src: iruasMockup, width: 604, height: 494, alt: 'projects.items.iruas.title' },
  websites: { src: websitesDesktop, width: 1774, height: 887, alt: 'services.items.websites.imageAlt' },
  brands: { src: brandsIdentity, width: 1774, height: 887, alt: 'services.items.brands.imageAlt' },
  audit: { src: experienceAudit, width: 1774, height: 887, alt: 'services.items.audit.imageAlt' },
} as const

export function Services() {
  const { t } = useTranslation()
  const { search } = useLocation()
  const sectionRef = useRef<HTMLElement>(null)
  const requestedKey = new URLSearchParams(search).get('servico')
  const linkedService = linkedServices.find(({ key }) => key === requestedKey)
  const requestedService = linkedService ?? services.find(({ key }) => key === requestedKey)
  const availableServices = linkedService ? [...services, linkedService] : services

  useLayoutEffect(() => {
    const section = sectionRef.current
    const header = document.querySelector('[data-theme-control]')?.closest('header')
    if (!section || !header) return

    const updateInset = () => {
      section.style.setProperty('--services-header-bottom', `${Math.max(0, header.getBoundingClientRect().bottom)}px`)
    }
    updateInset()

    const observer = new ResizeObserver(updateInset)
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    if (!requestedService) return
    const frame = requestAnimationFrame(() => {
      const trigger = sectionRef.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"][aria-controls]')
      trigger?.focus({ preventScroll: true })
      trigger?.scrollIntoView({ block: 'start', behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [requestedService])

  const accordionItems = availableServices.map((service) => {
    const { key, media: mediaKey } = service
    const tags = t(`services.items.${key}.tags`, { returnObjects: true })
    const media = mediaKey ? MEDIA[mediaKey] : null

    return {
      id: key,
      title: t(`services.items.${key}.title`),
      description: mediaKey ? t(`services.items.${key}.summary`) : undefined,
      content: (
        <div className={styles.card} data-media={Boolean(service.media)}>
          {media && (
            <div className={styles.media} data-media-kind={service.media}>
              <img
                src={media.src}
                width={media.width}
                height={media.height}
                alt={t(media.alt)}
                loading="lazy"
                decoding="async"
              />
              <span className={styles.fade} aria-hidden="true" />
            </div>
          )}
          <div className={styles.content}>
            {mediaKey && (
              <>
                <p className={styles.category}>{t(`services.items.${key}.category`)}</p>
                <p className={styles.headline}>
                  <span>{t(`services.items.${key}.headline`)}</span>{' '}
                  <span className={styles.muted}>{t(`services.items.${key}.headlineMuted`)}</span>
                </p>
              </>
            )}
            <p className={styles.description}>{t(`services.items.${key}.description`)}</p>
            <BadgeList items={tags} className={styles.tags} />
          </div>
        </div>
      ),
    }
  })

  return (
    <section ref={sectionRef} id="servicos" className={styles.section} aria-labelledby="services-title" data-linked-service={requestedService?.key}>
      <div className={styles.silk} aria-hidden="true" />
      <div className={`container ${styles.grid}`}>
        <div className={styles.intro}>
          <Reveal>
            <p className="eyebrow">{t('services.eyebrow')}</p>
            <h2 id="services-title" className="section-heading">
              {t('services.title')} <em>{t('services.titleMuted')}</em>
            </h2>
            <div className="section-desc">
              <p>{t('services.description')}</p>
            </div>
          </Reveal>
        </div>

        <Accordion
          key={requestedService?.key}
          items={accordionItems}
          initialOpenId={requestedService?.key ?? services[0].key}
          scrollDuration={500}
        />
      </div>
    </section>
  )
}
