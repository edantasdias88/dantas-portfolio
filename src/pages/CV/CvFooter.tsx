import { useTranslation } from 'react-i18next'
import { CaseLink } from '@/components/CaseLink'
import { ArrowUp, Mail, WhatsApp } from '@/components/Icons'
import cv from '@/data/cv.json'
import { site, whatsappUrl } from '@/data/site'
import styles from './CvFooter.module.scss'

const linkedIn = 'https://www.linkedin.com/in/edilson-dantas-dias/'

function toTop() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById('main')?.focus({ preventScroll: true })
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' })
}

export default function CvFooter() {
  const { t } = useTranslation()

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.contact}>
          <div className={styles.invite}>
            <h2>{t('cvFooter.title')}</h2>
            <p>{t('cvFooter.description')}</p>
          </div>
          <ul className={styles.links} role="list">
            <li>
              <CaseLink to={`mailto:${site.email || cv.email}`}>
                <span className={styles.label}><Mail size={18} />{t('footer.email')}</span>
              </CaseLink>
            </li>
            <li>
              <CaseLink to={linkedIn} target="_blank" rel="noopener noreferrer">
                <span className={styles.label}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect width="4" height="12" x="2" y="9" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                  LinkedIn
                </span>
              </CaseLink>
            </li>
            <li>
              <CaseLink to={whatsappUrl(site.whatsapp || cv.phone)} target="_blank" rel="noopener noreferrer">
                <span className={styles.label}><WhatsApp />{t('footer.whatsapp')}</span>
              </CaseLink>
            </li>
          </ul>
        </div>
        <div className={styles.copyright}>
          <p>© {new Date().getFullYear()} {cv.name}.</p>
          <button type="button" className={styles.top} onClick={toTop}>
            {t('footer.backToTop')} <ArrowUp size={18} />
          </button>
        </div>
      </div>
    </footer>
  )
}
