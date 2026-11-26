import { useTranslation } from 'react-i18next'
import { CaseLink } from '@/components/CaseLink'
import { ButtonLink } from '@/components/Button'
import { Seo } from '@/components/Seo'
import { iPhoneFrame as IPhoneFrame } from '@/components/iPhoneFrame'
import { iruasScreens, type IruasScreen } from '@/data/iruasCaseAssets'
import { caseHref, projects } from '@/data/projects'
import logo from '@/assets/projects/iruas/iruas-brand-lime.svg'
import conceptPhoto from '@/assets/projects/iruas/concept-city.webp'
import streetPhoto from '@/assets/projects/iruas/urban-residential-street.webp'
import { ExperienceCarousel } from '../CaaAppSequence/ExperienceCarousel'
import { CityMap } from './CityMap'
import styles from './IruasSequence.module.scss'

type EditorialSection = 'context' | 'challenge' | 'solution' | 'experience' | 'ai' | 'system' | 'closing'

const flows = [
  { key: 'routes', screens: ['route', 'realtime', 'map'], immersive: true },
  { key: 'camera', screens: ['camera', 'aim', 'address'], immersive: true },
  { key: 'reactions', screens: ['react', 'history', 'empty'] },
  { key: 'search', screens: ['filters', 'location', 'type', 'features', 'area', 'prices', 'amenities', 'results'] },
  { key: 'publish', screens: ['publish', 'details', 'value', 'media'] },
  { key: 'management', screens: ['manage', 'active', 'metrics', 'notifications', 'plans'] },
] as const satisfies readonly { key: string; screens: readonly IruasScreen[]; immersive?: boolean }[]

const swatches = [
  '#CAFD60', '#22252C', '#0F1115', '#FFFFFF',
]

export function IruasSequence() {
  const { t } = useTranslation()
  const ns = 'case.iruasCase'
  const heroTitle = t(`${ns}.hero.title`)
  const seoTitle = `iRuas — ${heroTitle}`
  const next = projects.find(({ key }) => key === 'caa')
  const paragraphs = (key: EditorialSection | typeof flows[number]['key']) => t(`${ns}.${key}.paragraphs`, { returnObjects: true }) as string[]
  const points = (key: 'challenge' | 'solution') => t(`${ns}.${key}.points`, { returnObjects: true }) as string[]
  const screen = (id: IruasScreen) => ({ id, src: iruasScreens[id], width: 375, height: 812, alt: t(`${ns}.screens.${id}`) })

  const copy = (key: EditorialSection) => (
    <>
      <div>
        {(key === 'ai' || key === 'system') && <p className="eyebrow">{t(`${ns}.${key}.eyebrow`)}</p>}
        <h2 id={`iruas-${key}`}>{t(`${ns}.${key}.title`)}</h2>
      </div>
      <div className={styles.prose}>
        {paragraphs(key).map((text) => <p key={text}>{text}</p>)}
        {(key === 'challenge' || key === 'solution') && (
          <ul className={styles.points} role="list">
            {points(key).map((text) => <li key={text}>{text}</li>)}
          </ul>
        )}
        {(key === 'ai' || key === 'system') && <p>{t(`${ns}.${key}.note`)}</p>}
      </div>
    </>
  )

  const gallery = (ids: readonly IruasScreen[]) => (
    <div className={styles.gallery}>
      {ids.map((id) => {
        const item = screen(id)
        return (
          <figure key={id}>
            <IPhoneFrame {...item} />
            <figcaption>{item.alt}</figcaption>
          </figure>
        )
      })}
    </div>
  )

  const flow = (entry: typeof flows[number]) => {
    const { key, screens } = entry
    const immersive = 'immersive' in entry
    const [description, ...supportingCopy] = paragraphs(key)
    if (key === 'publish' || key === 'management') supportingCopy.push(t(`${ns}.${key}.note`))
    return (
      <section className={immersive ? styles.immersive : styles.standard} aria-labelledby={`iruas-${key}`}>
        {key === 'routes' && <CityMap variant="routes" />}
        {key === 'camera' && (
          <img className={styles.cameraBackdrop} src={streetPhoto} width="1672" height="941" alt="" loading="lazy" decoding="async" />
        )}
        <div className={`container ${styles.flowContent}`}>
          <ExperienceCarousel
            id={`iruas-${key}`}
            eyebrow={t(`${ns}.${key}.eyebrow`)}
            title={t(`${ns}.${key}.title`)}
            description={description}
            supportingCopy={supportingCopy}
            slides={screens.map(screen)}
            className={styles.carousel}
            positionLabel={(current, total) => t(`${ns}.position`, { current, total })}
          />
        </div>
      </section>
    )
  }

  return (
    <article className={styles.case}>
      <Seo title={seoTitle} description={t('meta.cases.iruas')} workName={seoTitle} customSocial />
      <header data-iruas-hero className={`${styles.hero} ${styles.immersive}`}>
        <CityMap variant="hero" />
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <img className={styles.wordmark} src={logo} alt="iRuas" width="454" height="104" />
            <p className="eyebrow">{t(`${ns}.hero.eyebrow`)}</p>
            <h1>{heroTitle}</h1>
            <p>{t(`${ns}.hero.description`)}</p>
          </div>
          <div className={styles.heroDevices}>
            <IPhoneFrame {...screen('map')} loading="eager" />
            <IPhoneFrame {...screen('aim')} loading="eager" />
          </div>
        </div>
      </header>

      <section className={`container ${styles.editorial}`} aria-labelledby="iruas-context">{copy('context')}</section>
      <section className={`container ${styles.editorial}`} aria-labelledby="iruas-challenge">{copy('challenge')}</section>

      <figure className={styles.impact}>
        <img src={conceptPhoto} width="1024" height="1536" alt={t(`${ns}.photo`)} loading="lazy" decoding="async" />
      </figure>

      <section className={`container ${styles.editorial}`} aria-labelledby="iruas-solution">{copy('solution')}</section>
      <section className="container" aria-labelledby="iruas-experience">
        <div className={styles.editorial}>{copy('experience')}</div>
        {gallery(['results', 'camera', 'route'])}
      </section>

      {flow(flows[0])}
      {flow(flows[1])}
      {flow(flows[2])}
      {flow(flows[3])}
      {flow(flows[4])}

      <section className={`container ${styles.editorial} ${styles.ai}`} aria-labelledby="iruas-ai">
        <div className={styles.aiCopy}>{copy('ai')}</div>
        {gallery(['ai'])}
      </section>

      {flow(flows[5])}

      <section className="container" aria-labelledby="iruas-system">
        <div className={styles.editorial}>{copy('system')}</div>
        <div className={styles.systemSpec}>
          <div>
            <h3>{t(`${ns}.palette`)}</h3>
            <ul className={styles.swatches} role="list">
              {swatches.map((value) => (
                <li key={value}><span style={{ backgroundColor: value }} aria-hidden="true" /><span>{value}</span></li>
              ))}
            </ul>
          </div>
          <div>
            <h3>{t(`${ns}.type`)}</h3>
            <p>Montserrat · Inter</p>
          </div>
        </div>
        {gallery(['filters', 'results', 'empty'])}
      </section>

      <section className={`container ${styles.editorial}`} aria-labelledby="iruas-closing">{copy('closing')}</section>

      <nav className={`container ${styles.next}`} aria-label={t('common.nextProject')}>
        <ButtonLink to="/projetos" variant="ghost">← {t('case.allProjects')}</ButtonLink>
        {next && <CaseLink to={caseHref(next)} size="md">{t('common.nextProject')}: {t('projects.items.caa.name')}</CaseLink>}
      </nav>
    </article>
  )
}
