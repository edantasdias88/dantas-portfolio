import { useEffect, useRef, useState } from 'react'
import { subscribeToInitialLoaderExit } from '@/lib/initialLoad'
import styles from './IruasSequence.module.scss'

export function CityMap({ variant }: { variant: 'hero' | 'routes' }) {
  const map = useRef<SVGSVGElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = map.current
    if (!node) return
    let observer: IntersectionObserver | undefined
    const unsubscribe = subscribeToInitialLoaderExit(() => {
      if (!('IntersectionObserver' in window)) {
        setVisible(true)
        return
      }
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return
        setVisible(true)
        observer?.disconnect()
      }, { threshold: 0.15 })
      observer.observe(node)
    })

    return () => {
      unsubscribe()
      observer?.disconnect()
    }
  }, [])

  const hero = variant === 'hero'
  return (
    <svg ref={map} className={styles.map} data-visible={visible} data-map={variant} viewBox="0 0 1440 850"
      preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={`iruas-blocks-${variant}`} width="122" height="92" patternUnits="userSpaceOnUse" patternTransform="rotate(-27)">
          <path d="M0 0H122V92H0ZM40 0V92M84 0V92M0 43H122" stroke="#52595d" strokeWidth="1" fill="none" />
        </pattern>
      </defs>
      <rect width="1440" height="850" fill={`url(#iruas-blocks-${variant})`} opacity=".53" />
      <g fill="none" stroke="#546060" strokeWidth="2" opacity=".68">
        <path d="M348-10 423 99 574 173 688 258 806 453 907 513 1030 746 1101 860M645-8 675 52 820 163 1013 220 1153 450 1262 502 1448 546M935-12 998 115 1089 155 1241 411 1439 481" />
        <path d="m-20 676 189-104 173-69 143-102 199-96 139-103 229-125 260-120M365 853l215-157 187-89 176-46 178-108 205-113 133-27M733 865l117-86 185-122 148-58 264-158" />
      </g>
      <path className={styles.route} pathLength="1"
        d={hero ? 'M610 658 767 607 846 557 806 453 750 360 849 294 1013 220 1114 172 1242 107' : 'M829 742 907 678 1000 627 943 561 907 513 1028 455 1153 450 1272 396 1418 356'} />
      <g className={styles.pins}>
        {(hero ? [[610,658],[750,360],[1013,220],[1242,107]] : [[829,742],[943,561],[1153,450],[1418,356]]).map(([x,y]) => (
          <circle key={x} cx={x} cy={y} r="7" />
        ))}
      </g>
    </svg>
  )
}
