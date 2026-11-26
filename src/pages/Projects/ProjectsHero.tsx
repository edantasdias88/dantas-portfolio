import { useEffect, useRef, useState } from 'react'
import type { MouseEvent, PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { GlassSlab } from '@/components/GlassSlab'
import { useMediaQuery } from '@/lib/hooks'
import styles from './ProjectsHero.module.scss'

const tiltQuery = '(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
const layers = ['strategy', 'design', 'technology'] as const

export const PROJECTS_LIST_ID = 'lista-de-projetos'

function GlassStack() {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const canTilt = useMediaQuery(tiltQuery)

  useEffect(() => {
    const scene = ref.current
    if (!scene || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(scene)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!canTilt) {
      ref.current?.style.removeProperty('--yaw')
      ref.current?.style.removeProperty('--pitch')
    }
  }, [canTilt])

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (!canTilt || event.pointerType !== 'mouse') return
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    const direction = (value: number) => Math.max(-1, Math.min(1, value * 2 - 1))
    event.currentTarget.style.setProperty('--yaw', `${direction((event.clientX - left) / width) * 13}deg`)
    event.currentTarget.style.setProperty('--pitch', `${direction((event.clientY - top) / height) * -10}deg`)
  }

  function resetTilt(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty('--yaw')
    event.currentTarget.style.removeProperty('--pitch')
  }

  return (
    <div ref={ref} className={styles.scene} aria-hidden="true" data-visible={visible}
      onPointerMove={tilt} onPointerLeave={resetTilt} onPointerCancel={resetTilt}>
      <div className={styles.glow} />
      <div className={styles.tilt}>
        {layers.map((layer) => (
          <div key={layer} className={styles.layer} data-layer={layer}>
            <GlassSlab brand={layer === 'design'} />
          </div>
        ))}
      </div>
    </div>
  )
}

function exploreProjects(event: MouseEvent<HTMLAnchorElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const list = document.getElementById(PROJECTS_LIST_ID)
  if (!list) return

  event.preventDefault()
  const header = document.querySelector('[data-theme-control]')?.closest('header')
  const inset = (header?.getBoundingClientRect().bottom ?? 0) + 16
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  list.focus({ preventScroll: true })
  window.scrollTo({
    top: window.scrollY + list.getBoundingClientRect().top - inset,
    behavior: reduced ? 'instant' : 'smooth',
  })
}

export function ProjectsHero() {
  const { t } = useTranslation()

  return (
    <section className={styles.hero} aria-labelledby="projects-hero-title">
      <div className={`container ${styles.layout}`}>
        <div className={styles.content}>
          <div className={styles.copy}>
            <p className="eyebrow">{t('projectsPage.eyebrow')}</p>
            <h1 id="projects-hero-title" className={styles.heading}>
              {t('projectsPage.title')}{' '}
              <span>{t('projectsPage.titleMuted')}</span>
            </h1>
            <p className="lead">{t('projectsPage.description')}</p>
          </div>
          <a className={styles.explore} href={`#${PROJECTS_LIST_ID}`} onClick={exploreProjects}>
            <span>{t('projectsPage.explore')}</span>
            <span className={styles.rule} aria-hidden="true" />
            <span className={styles.arrow}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 5v14" />
                <path d="m19 12-7 7-7-7" />
              </svg>
            </span>
          </a>
        </div>
        <GlassStack />
      </div>
    </section>
  )
}
