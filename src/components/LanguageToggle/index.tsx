import { useTranslation } from 'react-i18next'
import { setLanguage } from '@/lib/i18n'
import { SegmentedToggle } from '../SegmentedToggle'

export function LanguageToggle({ className }: { className?: string }) {
  const { t, i18n } = useTranslation()
  return (
    <SegmentedToggle
      label={t('a11y.languageSwitch')}
      className={className}
      active={i18n.resolvedLanguage === 'en' ? 1 : 0}
      options={[
        { label: 'Português (Brasil)', lang: 'pt-BR', content: 'PT', onSelect: () => setLanguage('pt-BR') },
        { label: 'English', lang: 'en', content: 'EN', onSelect: () => setLanguage('en') },
      ]}
    />
  )
}
