import { useTranslation } from 'react-i18next'
import { CaseActionButton } from '@/components/CaseLink'
import styles from './CaaAppSequence.module.scss'

interface CarouselNavigationProps {
  count: number
  active: number
  transitioning?: boolean
  controls: string
  className?: string
  label?: string
  onNavigate: (index: number) => void
}

export function CarouselNavigation({ count, active, transitioning, controls, className, label, onNavigate }: CarouselNavigationProps) {
  const { t } = useTranslation()
  if (count < 2) return null

  const navigate = (index: number) => {
    if (!transitioning && index >= 0 && index < count) onNavigate(index)
  }

  return (
    <div className={[styles.discoveryControls, className].filter(Boolean).join(' ')}
      role="group" aria-label={label ?? t('case.caaPresentation.experience.navigation')}>
      <CaseActionButton direction="previous"
        aria-label={t('case.caaPresentation.experience.previousScreen')}
        aria-controls={controls} aria-disabled={active === 0}
        onClick={() => navigate(active - 1)} />
      <CaseActionButton direction="next"
        aria-label={t('case.caaPresentation.experience.nextScreen')}
        aria-controls={controls} aria-disabled={active === count - 1}
        onClick={() => navigate(active + 1)} />
    </div>
  )
}
