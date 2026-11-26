import styles from './BadgeList.module.scss'

export function BadgeList({ items, className }: { items: readonly string[]; className?: string }) {
  return (
    <ul className={className ? `${styles.list} ${className}` : styles.list} role="list">
      {items.map((item) => <li key={item} className={styles.badge}>{item}</li>)}
    </ul>
  )
}
