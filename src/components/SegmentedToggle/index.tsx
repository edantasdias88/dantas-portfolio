import type { ReactNode } from 'react'
import styles from './SegmentedToggle.module.scss'

interface Option {
  label: string
  lang?: string
  content: ReactNode
  onSelect: () => void
}

export function SegmentedToggle({ label, options, active, className }: {
  label: string
  options: readonly [Option, Option]
  active: 0 | 1
  className?: string
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={[styles.toggle, className].filter(Boolean).join(' ')}
      data-active={active}
    >
      <span className={styles.track} aria-hidden="true">
        <span className={styles.thumb} />
      </span>
      {options.map((option, index) => (
        <button
          key={index}
          type="button"
          className={styles.option}
          lang={option.lang}
          aria-label={option.label}
          aria-pressed={active === index}
          onClick={option.onSelect}
        >
          <span className={styles.symbol} aria-hidden="true">{option.content}</span>
        </button>
      ))}
    </div>
  )
}
