import { useTranslation } from 'react-i18next'
import { useTheme } from '@/lib/theme'
import { Moon, Sun } from '../Icons'
import { SegmentedToggle } from '../SegmentedToggle'

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme()
  const { t } = useTranslation()
  const isDark = theme === 'dark'
  return (
    <SegmentedToggle
      label={t('nav.theme')}
      className={className}
      active={isDark ? 0 : 1}
      options={[
        { label: t('a11y.themeToDark'), content: <Moon size={14} />, onSelect: () => { if (!isDark) toggleTheme() } },
        { label: t('a11y.themeToLight'), content: <Sun size={14} />, onSelect: () => { if (isDark) toggleTheme() } },
      ]}
    />
  )
}
