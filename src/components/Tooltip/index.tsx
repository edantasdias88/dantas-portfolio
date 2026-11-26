import { useEffect, useLayoutEffect, useRef, type ComponentPropsWithRef } from 'react'
import { createPortal } from 'react-dom'
import styles from './Tooltip.module.scss'

export function TooltipLabel({ className, ...props }: ComponentPropsWithRef<'span'>) {
  return <span {...props} className={className ? `${styles.label} ${className}` : styles.label} />
}

export type TooltipState = {
  name: string
  anchor: HTMLButtonElement
  mode: 'hover' | 'focus' | 'touch'
  open: boolean
}

export function AnchoredTooltip({ tooltip, onEnter, onLeave }: {
  tooltip: TooltipState
  onEnter: () => void
  onLeave: () => void
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const { anchor, name, open } = tooltip

  useLayoutEffect(() => {
    const tip = ref.current
    if (!tip || !open) return

    const place = () => {
      const bounds = anchor.getBoundingClientRect()
      const width = tip.offsetWidth
      const height = tip.offsetHeight
      const edge = 8
      const gap = 8
      const idealLeft = bounds.left + (bounds.width - width) / 2
      const left = Math.max(edge, Math.min(idealLeft, window.innerWidth - width - edge))
      const above = bounds.top - height - gap
      const top = above >= edge ? above : Math.min(bounds.bottom + gap, window.innerHeight - height - edge)

      tip.style.left = `${left}px`
      tip.style.top = `${Math.max(edge, top)}px`
    }

    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [anchor, name, open])

  return createPortal(
    <TooltipLabel ref={ref} className={styles.anchored} role="tooltip" aria-hidden={!open}
      data-open={open} onPointerEnter={onEnter} onPointerLeave={onLeave}>
      {name}
    </TooltipLabel>,
    document.body,
  )
}

export function useTooltipDismiss(
  tooltip: TooltipState | null,
  close: () => void,
) {
  useEffect(() => {
    if (!tooltip?.open) return

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    const onOutside = (event: PointerEvent) => {
      if (!(event.target instanceof Node) || tooltip.anchor.contains(event.target)) return
      if (event.target instanceof Element && event.target.closest('[role="tooltip"]')) return
      close()
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onOutside)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onOutside)
    }
  }, [tooltip, close])
}
