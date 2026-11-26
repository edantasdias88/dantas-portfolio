import type { ReactNode } from 'react'
import styles from './GlassSlab.module.scss'

export function GlassSlab({ brand = false, children }: { brand?: boolean; children?: ReactNode }) {
  return (
    <div className={styles.slab} data-brand={brand || undefined}>
      <span className={styles.back} />
      <span className={styles.middle} />
      <span className={styles.bevel} />
      <div className={styles.surface}>{children}</div>
    </div>
  )
}
