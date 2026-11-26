import { useEffect, useRef, useState } from 'react'

let stopCurrentAdjustment: (() => void) | undefined
const pageScrollKeys = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])

export function accordionEaseOut(progress: number) {
  return 1 - (1 - progress) ** 3
}

function precedingPanels(trigger: HTMLButtonElement) {
  const panels: Element[] = []
  for (let item = trigger.closest('li')?.previousElementSibling; item; item = item.previousElementSibling) {
    const panel = item.querySelector(':scope > [role="region"]')
    if (panel) panels.push(panel)
  }
  return panels
}

function keepTriggerVisible(trigger: HTMLButtonElement, scrollDuration?: number) {
  const root = document.scrollingElement
  const panelId = trigger.getAttribute('aria-controls')
  if (!(root instanceof HTMLElement) || !panelId) return
  const scrollRoot = root
  const controlledPanelId = panelId

  const header = document.querySelector('[data-theme-control]')?.closest('header')
  const initialTop = trigger.getBoundingClientRect().top
  const closingPanels = scrollDuration === undefined ? [] : precedingPanels(trigger)
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  const scrollAnchor = root.style.getPropertyValue('overflow-anchor')
  const scrollAnchorPriority = root.style.getPropertyPriority('overflow-anchor')
  const input = new AbortController()
  const options = { capture: true, passive: true, signal: input.signal }
  let frame = 0
  let previousLayout: number[] = []
  let stableFrames = 0
  let correcting = false
  let scrollAnimation: { start: number; from: number } | undefined

  function stop() {
    cancelAnimationFrame(frame)
    input.abort()
    if (scrollAnchor) {
      scrollRoot.style.setProperty('overflow-anchor', scrollAnchor, scrollAnchorPriority)
    } else {
      scrollRoot.style.removeProperty('overflow-anchor')
    }
    if (stopCurrentAdjustment === stop) stopCurrentAdjustment = undefined
  }

  function update(now: number) {
    if (!trigger.isConnected || trigger.getAttribute('aria-expanded') !== 'true') {
      stop()
      return
    }

    const rootHeight = document.documentElement.clientHeight
    const viewport = window.visualViewport
    const viewportTop = viewport?.offsetTop ?? 0
    const viewportBottom = viewportTop + (viewport?.height ?? rootHeight)
    const headerBottom = Math.max(0, header?.getBoundingClientRect().bottom ?? 0)
    const rect = trigger.getBoundingClientRect()
    const panel = document.getElementById(controlledPanelId)?.getBoundingClientRect()
    const scrollTop = window.scrollY
    const minTop = Math.max(headerBottom, viewportTop) + 16
    // Reserve the start of the panel without scrolling past the heading.
    const panelStart = panel ? panel.top - rect.top : rect.height
    const maxTop = Math.max(minTop, viewportBottom - Math.max(rect.height, panelStart) - 24)
    const projectedTop = rect.top - closingPanels.reduce((height, closingPanel) =>
      height + closingPanel.getBoundingClientRect().height, 0)
    const layout = [rect.top + scrollTop, rect.height, panelStart, panel?.height ?? 0, minTop, maxTop]
    const layoutChanged = layout.some((value, index) => Math.abs(value - (previousLayout[index] ?? Infinity)) > 0.1)
    stableFrames = layoutChanged ? 0 : stableFrames + 1
    previousLayout = layout

    correcting ||= projectedTop < minTop - 1 || projectedTop > maxTop + 1
    if (scrollDuration !== undefined && correcting) {
      // Follow the moving bounds of the panel while keeping the scroll distance minimal.
      const from = scrollAnimation?.from ?? scrollTop
      const triggerTop = projectedTop + scrollTop
      const maxScroll = Math.max(0, scrollRoot.scrollHeight - rootHeight)
      const lowerBound = Math.min(maxScroll, Math.max(0, triggerTop - maxTop))
      const upperBound = Math.min(maxScroll, Math.max(0, triggerTop - minTop))
      const target = Math.max(lowerBound, Math.min(upperBound, from))

      scrollAnimation ??= { start: now, from }
      const progress = reduceMotion ? 1 : Math.min(1, (now - scrollAnimation.start) / scrollDuration)
      const position = from + (target - from) * accordionEaseOut(progress)
      if (Math.abs(position - scrollTop) > 0.5) {
        window.scrollTo({ top: position, behavior: 'instant' })
      }
      correcting = progress < 1 && Math.abs(target - from) > 0.5
      if (!correcting) scrollAnimation = undefined
    } else if (correcting) {
      const preferredTop = Math.min(maxTop, Math.max(minTop, initialTop))
      const maxScroll = Math.max(0, scrollRoot.scrollHeight - rootHeight)
      const target = Math.min(maxScroll, Math.max(0, scrollTop + rect.top - preferredTop))
      const distance = target - scrollTop
      correcting = Math.abs(distance) > 1
      if (correcting) {
        const step = reduceMotion || Math.abs(distance) < 4 ? distance : distance * 0.35
        window.scrollTo({ top: scrollTop + step, behavior: 'instant' })
      }
    }

    // Motion animates panel height in JavaScript. Track measured layout until it
    // settles, including the final frame when the closing panel leaves the DOM.
    if (stableFrames < 4 || correcting) frame = requestAnimationFrame(update)
    else stop()
  }

  stopCurrentAdjustment = stop
  root.style.setProperty('overflow-anchor', 'none')
  window.addEventListener('wheel', stop, options)
  window.addEventListener('touchmove', stop, options)
  window.addEventListener('pointerdown', stop, options)
  window.addEventListener('resize', stop, options)
  window.addEventListener('keydown', (event) => {
    if (pageScrollKeys.has(event.key)) stop()
  }, options)
  frame = requestAnimationFrame(update)
  return stop
}

export function useAccordion<T>(initialOpen: T | null, scrollDuration?: number) {
  const [openId, setOpenId] = useState<T | null>(initialOpen)
  const stopAdjustment = useRef<(() => void) | undefined>(undefined)

  useEffect(() => () => {
    if (stopCurrentAdjustment === stopAdjustment.current) stopAdjustment.current?.()
  }, [])

  function toggle(id: T, trigger: HTMLButtonElement) {
    stopCurrentAdjustment?.()
    if (openId === id) {
      setOpenId(null)
      return
    }

    stopAdjustment.current = keepTriggerVisible(trigger, scrollDuration)
    setOpenId(id)
  }

  return { openId, toggle }
}
