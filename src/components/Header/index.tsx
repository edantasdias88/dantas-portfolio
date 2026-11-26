import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useMotionValueEvent, useScroll } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { BrandLogo } from '@/components/BrandLogo'
import { useTheme } from '@/lib/theme'
import { FullscreenMenu } from '../FullscreenMenu'
import { Moon, Sun } from '../Icons'
import styles from './Header.module.scss'

export function Header({ overIruasHero = false }: { overIruasHero?: boolean }) {
  const { t } = useTranslation()
  const { theme, toggleTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null)
  const [isCompact, setIsCompact] = useState(
    () => typeof window !== 'undefined' && window.scrollY > 48,
  )
  const { scrollY } = useScroll()
  const close = useCallback(() => setMenuOpen(false), [])
  const isDark = theme === 'dark'
  const inner = useRef<HTMLDivElement>(null)
  const [heroOverlap, setHeroOverlap] = useState(true)

  useLayoutEffect(() => {
    if (!overIruasHero) return
    const main = document.getElementById('main')
    const bar = inner.current
    if (!main || !bar) return

    let hero: HTMLElement | null = null
    const update = () => {
      if (!hero) return
      const bounds = hero.getBoundingClientRect()
      const header = bar.getBoundingClientRect()
      setHeroOverlap(bounds.bottom > header.top && bounds.top < header.bottom)
    }
    const sizeObserver = new ResizeObserver(update)
    const findHero = () => {
      hero = main.querySelector('[data-iruas-hero]')
      if (!hero) return
      mountObserver.disconnect()
      sizeObserver.observe(hero)
      update()
    }
    const mountObserver = new MutationObserver(findHero)
    setHeroOverlap(true)
    mountObserver.observe(main, { childList: true, subtree: true })
    sizeObserver.observe(bar)
    findHero()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      mountObserver.disconnect()
      sizeObserver.disconnect()
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update)
    }
  }, [overIruasHero])

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setIsCompact((compact) => {
      if (compact) return latest > 16
      return latest > 48
    })
  })

  return (
    <header className={styles.header} data-iruas-header={overIruasHero || undefined}>
      <div ref={inner} className={`container ${styles.inner} ${isCompact ? styles.compact : ''}`}
        data-theme={overIruasHero && heroOverlap ? 'dark' : undefined}>
        <Link to="/" className={styles.brand} aria-label={t('a11y.home')}>
          <BrandLogo
            className={styles.logo}
            data-brand-logo
          />
        </Link>

        {/* Figma: "Navigation" — pílula de vidro com tema | menu */}
        <div className={styles.nav}>
          <button
            type="button"
            className={styles.navButton}
            data-theme-control="true"
            onClick={toggleTheme}
            aria-label={isDark ? t('a11y.themeToLight') : t('a11y.themeToDark')}
          >
            {isDark ? <Sun key="sun" size={24} /> : <Moon key="moon" size={22} />}
          </button>
          <span className={styles.divider} aria-hidden="true" />
          <button
            type="button"
            className={styles.navButton}
            aria-label={t('a11y.openMenu')}
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
            onClick={(e) => {
              setTrigger(e.currentTarget)
              setMenuOpen(true)
            }}
          >
            <span className={styles.menuIcon} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>
      <FullscreenMenu open={menuOpen} onClose={close} returnFocusTo={trigger} />
    </header>
  )
}
