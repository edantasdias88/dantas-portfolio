import type { Ref } from 'react'
import artwork from '@/assets/images/logo-wordmark.svg?raw'
import styles from './BrandLogo.module.scss'

const paths = artwork.slice(artwork.indexOf('>') + 1, artwork.lastIndexOf('</svg>'))
  .replaceAll('fill="#070A0F"', 'fill="var(--brand-wordmark-ink, #070A0F)"')

export function BrandLogo({ className, ref, 'data-brand-logo': brandTarget }: {
  className?: string
  ref?: Ref<SVGSVGElement>
  'data-brand-logo'?: boolean
}) {
  return <svg ref={ref} className={[styles.logo, className].filter(Boolean).join(' ')}
    data-brand-logo={brandTarget} width="2740" height="287" viewBox="0 0 2740 287"
    fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"
    dangerouslySetInnerHTML={{ __html: paths }} />
}
