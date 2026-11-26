import { useCallback, useEffect, useRef, useState } from 'react'
import figma from '@/assets/about/tools/figma.svg'
import sketch from '@/assets/about/tools/sketch.svg'
import adobexd from '@/assets/about/tools/adobexd.svg'
import photoshop from '@/assets/about/tools/photoshop.svg'
import illustrator from '@/assets/about/tools/illustrator.svg'
import miro from '@/assets/about/tools/miro.svg'
import zeplin from '@/assets/about/tools/zeplin.svg'
import notion from '@/assets/about/tools/notion.svg'
import zeroheight from '@/assets/about/tools/zeroheight.svg'
import jira from '@/assets/about/tools/jira.svg'
import confluence from '@/assets/about/tools/confluence.svg'
import html from '@/assets/about/tools/html5.svg'
import css from '@/assets/about/tools/css3.svg'
import javascript from '@/assets/about/tools/javascript.svg'
import github from '@/assets/about/tools/github.svg'
import githubDark from '@/assets/about/tools/github-dark.svg'
import analytics from '@/assets/about/tools/googleanalytics.svg'
import hotjar from '@/assets/about/tools/hotjar.svg'
import trello from '@/assets/cv/tools/trello.svg'
import git from '@/assets/cv/tools/git.svg'
import wordpress from '@/assets/cv/tools/wordpress.svg'
import wordpressDark from '@/assets/cv/tools/wordpress-dark.png'
import tagManager from '@/assets/cv/tools/google-tag-manager.svg'
import { useTheme } from '@/lib/theme'
import { AnchoredTooltip, useTooltipDismiss, type TooltipState } from '@/components/Tooltip'
import styles from './CV.module.scss'

const groups = {
  design: [
    ['Figma', figma], ['Sketch', sketch], ['Adobe XD', adobexd],
    ['Adobe Photoshop', photoshop], ['Adobe Illustrator', illustrator], ['Miro', miro], ['Zeplin', zeplin],
  ],
  management: [
    ['Notion', notion], ['Zeroheight', zeroheight], ['Jira', jira], ['Confluence', confluence], ['Trello', trello],
  ],
  development: [
    ['HTML', html], ['CSS', css], ['JavaScript', javascript], ['Git', git],
    ['GitHub', github, githubDark], ['WordPress', wordpress, wordpressDark],
  ],
  analytics: [['Google Analytics', analytics], ['Google Tag Manager', tagManager], ['Hotjar', hotjar]],
} satisfies Record<string, [name: string, src: string, darkSrc?: string][]>

type Category = keyof typeof groups
const categories = Object.keys(groups) as Category[]

export function CvTools({ labels }: { labels: Record<Category, string> }) {
  const { theme } = useTheme()
  const [tooltip, setTooltip] = useState<TooltipState | null>(null)
  const closeTimer = useRef<number | undefined>(undefined)
  const pointer = useRef('')

  const cancelClose = useCallback(() => window.clearTimeout(closeTimer.current), [])
  const close = useCallback(() => {
    cancelClose()
    setTooltip((current) => current?.open ? { ...current, open: false } : current)
  }, [cancelClose])

  useTooltipDismiss(tooltip, close)
  useEffect(() => cancelClose, [cancelClose])

  const open = (name: string, anchor: HTMLButtonElement, mode: TooltipState['mode']) => {
    cancelClose()
    setTooltip({ name, anchor, mode, open: true })
  }
  const scheduleClose = () => {
    cancelClose()
    closeTimer.current = window.setTimeout(() => {
      setTooltip((current) => current?.open && current.mode === 'hover' ? { ...current, open: false } : current)
    }, 160)
  }

  return (
    <div className={styles.toolGroups}>
      {categories.map((category) => (
        <div key={category}>
          <h3>{labels[category]}</h3>
          <ul className={styles.toolGrid} role="list">
            {groups[category].map(([name, src, darkSrc]) => (
              <li key={name}>
                <button type="button" aria-label={name}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') open(name, event.currentTarget, 'hover')
                  }}
                  onPointerLeave={scheduleClose}
                  onPointerDown={(event) => { pointer.current = event.pointerType }}
                  onFocus={(event) => {
                    if (event.currentTarget.matches(':focus-visible')) open(name, event.currentTarget, 'focus')
                  }}
                  onBlur={(event) => {
                    if (tooltip?.mode === 'focus' && tooltip.anchor === event.currentTarget) close()
                  }}
                  onClick={(event) => {
                    if (event.detail === 0 || pointer.current !== 'mouse') {
                      const mode = event.detail === 0 ? 'focus' : 'touch'
                      if (tooltip?.open && tooltip.anchor === event.currentTarget && tooltip.mode === mode) close()
                      else open(name, event.currentTarget, mode)
                    }
                  }}>
                  <img src={theme === 'dark' && darkSrc ? darkSrc : src} alt="" width="32" height="32" loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {tooltip && <AnchoredTooltip tooltip={tooltip} onEnter={cancelClose} onLeave={scheduleClose} />}
    </div>
  )
}
