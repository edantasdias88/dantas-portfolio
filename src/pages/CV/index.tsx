import { useTranslation } from 'react-i18next'
import { ButtonLink } from '@/components/Button'
import { BadgeList } from '@/components/BadgeList'
import { Seo } from '@/components/Seo'
import cv from '@/data/cv.json'
import accentureLogo from '@/assets/cv/experience-logos/accenture.png'
import advanceLogo from '@/assets/cv/experience-logos/advance.png'
import caaLogo from '@/assets/cv/experience-logos/compre-alugue-agora.png'
import focusLogo from '@/assets/cv/experience-logos/focus-textil.png'
import tricaeLogo from '@/assets/cv/experience-logos/tricae.png'
import vonexLogo from '@/assets/cv/experience-logos/vonex.png'
import brazilFlag from '@/assets/cv/flags/br.svg'
import usaFlag from '@/assets/cv/flags/us.svg'
import spainFlag from '@/assets/cv/flags/es.svg'
import page from '../page.module.scss'
import { CvStats } from './CvStats'
import { CvTools } from './CvTools'
import styles from './CV.module.scss'

const companyLogos: Partial<Record<string, string>> = {
  'Compre & Alugue Agora': caaLogo,
  'Accenture Brasil': accentureLogo,
  'Focus Textil': focusLogo,
  'Advance Telecomunicações Ltda.': advanceLogo,
  Tricae: tricaeLogo,
  Vonex: vonexLogo,
}

const languageFlags = [brazilFlag, usaFlag, spainFlag]

const portfolio = 'https://edantasdias88.github.io/dantas-portfolio/'
const monthDate = (value: string) => new Date(`${value}-01T00:00:00Z`)
const monthCount = (start: string) => {
  const date = monthDate(start)
  const now = new Date()
  return (now.getFullYear() - date.getUTCFullYear()) * 12 + now.getMonth() - date.getUTCMonth()
}

const iconPaths = {
  download: 'M12 3v12m-4-4 4 4 4-4m-11 5v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3',
  briefcase: 'M10 16h4m-12-3a18 18 0 0 0 20 0M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M4 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z',
} as const

function Icon({ name }: { name: keyof typeof iconPaths }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={iconPaths[name]} /></svg>
}

export default function CVPage() {
  const { t, i18n } = useTranslation()
  const english = i18n.resolvedLanguage === 'en'
  const locale = english ? 'en' : 'pt-BR'
  const copy = cv.copy[locale]
  const date = new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' })
  const duration = new Intl.NumberFormat(locale, { style: 'unit', unit: 'year', unitDisplay: 'long' })
  const months = new Intl.NumberFormat(locale, { style: 'unit', unit: 'month', unitDisplay: 'long' })
  return (
    <div className={styles.cv}>
      <Seo title={t('meta.cv.title')} description={t('meta.cv.description')} customSocial />
      <section className={styles.hero} aria-labelledby="cv-title">
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className="eyebrow">{copy.eyebrow}</p>
            <h1 id="cv-title">{cv.name}</h1>
            <p className={styles.headline}>{cv.headline}</p>
            <CvStats labels={copy.stats} />
            <div className={styles.printContact}>
              <a href={`mailto:${cv.email}`}>{cv.email}</a> · <span>{cv.phone}</span>
              <br /><a href={portfolio}>{portfolio}</a>
            </div>
          </div>
          <div className={styles.letter}>
            <h2>{copy.greeting}</h2>
            {copy.letter.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <div className={styles.actions}>
              <ButtonLink to={`/cv/edilson-dantas-dias-${english ? 'en' : 'pt'}.pdf`} reloadDocument download>
                <span><Icon name="download" />{copy.download}</span>
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
      <div className={`container ${styles.divider}`} aria-hidden="true" />
      <div className={`container ${styles.main}`}>
        <section aria-labelledby="cv-experience">
          <h2 id="cv-experience">{copy.experience}</h2>
          <ol id="cv-experience-list" className={styles.experiences} role="list">
            {cv.experience.map((job) => {
              const text = english ? job.en : job.pt
              const logo = companyLogos[job.company]
              const elapsed = monthCount(job.start)
              const [years, partial] = job.duration ?? [Math.floor(elapsed / 12), elapsed % 12]
              const total = [years ? duration.format(years) : '', partial ? months.format(partial) : ''].filter(Boolean).join(' ')
              return (
                <li key={job.company}>
                  <div className={styles.company}>
                    <span className={styles.companyMark} aria-hidden="true">
                      {logo ? <img src={logo} alt="" width="48" height="48" className={logo === tricaeLogo || logo === focusLogo ? styles.largerLogo : undefined} /> : <Icon name="briefcase" />}
                    </span>
                    <div>
                      <h3>{text.role}</h3>
                      <p>{job.company}</p>
                      <p className={styles.period}>
                        <time dateTime={job.start}>{date.format(monthDate(job.start))}</time> – {job.end ? <time dateTime={job.end}>{date.format(monthDate(job.end))}</time> : copy.present}
                        {total && <> · {total}</>}
                      </p>
                    </div>
                  </div>
                  <ul className={styles.responsibilities}>{text.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
                </li>
              )
            })}
          </ol>
        </section>
        <aside className={styles.sidebar}>
          <section className={styles.glass}>
            <h2>{copy.specialtiesTitle}</h2>
            <BadgeList items={copy.specialties} />
          </section>
          <section className={styles.glass}>
            <h2>{copy.skillsTitle}</h2>
            <dl className={styles.skills}>{copy.skills.map(([category, details]) => (
              <div key={category}><dt>{category}</dt><dd>{details}</dd></div>
            ))}</dl>
          </section>
          <section className={styles.glass}>
            <h2>{copy.toolsTitle}</h2>
            <CvTools labels={copy.toolCategories} />
          </section>
          <section className={styles.glass}>
            <h2>{copy.softTitle}</h2>
            <BadgeList items={copy.soft} />
          </section>
          <section className={styles.glass}>
            <h2>{copy.languagesTitle}</h2>
            <dl className={styles.languages}>{copy.languages.map(([language, level], index) => (
              <div key={language}>
                <dt><img src={languageFlags[index]} alt="" width="32" height="32" />{language}</dt>
                <dd>{level}</dd>
              </div>
            ))}</dl>
          </section>
        </aside>
        <aside className={styles.printSidebar}>
          <section><h2>{copy.about}</h2><p>{copy.summary}</p>
          </section>
          <section><h2>{copy.specialtiesTitle}</h2>
            <ul className={styles.printChips}>{copy.specialties.map((item) => <li key={item} className={page.chip}>{item}</li>)}</ul>
          </section>
          <section><h2>{copy.knowledgeTitle}</h2>
            <dl>{copy.knowledge.map(([category, details]) => <div key={category}><dt>{category}</dt><dd>{details}</dd></div>)}</dl>
          </section>
          <section><h2>{copy.softTitle}</h2>
            <ul className={styles.printChips}>{copy.soft.map((item) => <li key={item} className={page.chip}>{item}</li>)}</ul>
          </section>
          <section><h2>{copy.languagesTitle}</h2>
            <dl>{copy.languages.map(([language, level]) => <div key={language}><dt>{language}</dt><dd>{level}</dd></div>)}</dl>
          </section>
        </aside>
      </div>
    </div>
  )
}
