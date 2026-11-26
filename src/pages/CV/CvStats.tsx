import { useEffect, useRef, useState } from 'react'
import cv from '@/data/cv.json'
import { subscribeToInitialLoaderExit } from '@/lib/initialLoad'
import styles from './CV.module.scss'

const indicators = ['clock', 'pen', 'layers'] as const
type Indicator = (typeof indicators)[number]

const artwork = {
  clock: <>
    <circle cx="12" cy="12" r="10" />
    <polyline className={styles.clockHands} points="12 6 12 12 16 14" />
  </>,
  pen: <>
    <path d="m12 19 7-7 3 3-7 7-3-3z" />
    <path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
    <path d="m2 2 7.586 7.586" />
    <circle cx="11" cy="11" r="2" />
  </>,
  layers: <>
    <path className={styles.layerTop} d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.84l8.57 3.91a2 2 0 0 0 1.66 0l8.57-3.91a1 1 0 0 0 0-1.84z" />
    <path d="M2 12a1 1 0 0 0 .6.92l8.57 3.91a2 2 0 0 0 1.66 0l8.57-3.91a1 1 0 0 0 .6-.92" />
    <path className={styles.layerBottom} d="M2 17a1 1 0 0 0 .6.92l8.57 3.91a2 2 0 0 0 1.66 0l8.57-3.91a1 1 0 0 0 .6-.92" />
  </>,
}

export function CvStats({ labels }: { labels: Record<Indicator, string> }) {
  const list = useRef<HTMLUListElement>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const target = list.current
    if (!target) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let observer: IntersectionObserver | undefined
    let completed = false
    const finish = () => {
      completed = true
      observer?.disconnect()
      cancelAnimationFrame(frame)
      setProgress(1)
    }
    const onMotionChange = () => {
      if (motion.matches) finish()
    }

    const unsubscribe = subscribeToInitialLoaderExit(() => {
      if (completed) return
      if (motion.matches || !('IntersectionObserver' in window)) {
        finish()
        return
      }
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting || completed) return
        observer?.disconnect()
        const start = performance.now()
        const tick = (time: number) => {
          const elapsed = Math.min(1, Math.max(0, time - start) / 1600)
          if (elapsed === 1) {
            finish()
            return
          }
          setProgress(1 - (1 - elapsed) ** 3)
          frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      })
      observer.observe(target)
    })
    motion.addEventListener('change', onMotionChange)

    return () => {
      unsubscribe()
      observer?.disconnect()
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', onMotionChange)
    }
  }, [])

  return (
    <ul className={styles.stats} ref={list} role="list">
      {indicators.map((icon) => {
        const value = cv.stats[icon]
        return (
          <li key={icon} data-icon={icon}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {artwork[icon]}
            </svg>
            <strong>
              <span className="visually-hidden">{value}+</span>
              <span className={styles.statAnimated} aria-hidden="true">
                {Math.floor(value * progress)}{progress === 1 && '+'}
              </span>
              <span className={styles.statFinal} aria-hidden="true">{value}+</span>
            </strong>
            <span className={styles.statLabel}>{labels[icon]}</span>
          </li>
        )
      })}
    </ul>
  )
}
