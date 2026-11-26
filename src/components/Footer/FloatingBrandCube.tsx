import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { GlassSlab } from '@/components/GlassSlab'
import { useMediaQuery } from '@/lib/hooks'
import { useTheme } from '@/lib/theme'
import { loadBrandMarks, paintRoundedCube } from './roundedCube'
import styles from './FloatingBrandCube.module.scss'

const markAsset = `${import.meta.env.BASE_URL}favicon-e.svg`
const tiltQuery = '(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

export function FloatingBrandCube() {
  const { theme } = useTheme()
  const sceneRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const setYaw = useRef<((yaw: number) => void) | null>(null)
  const [visible, setVisible] = useState(false)
  const canTilt = useMediaQuery(tiltQuery)

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(scene)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let mark: HTMLImageElement | undefined
    let disposed = false
    let frame = 0
    let lastTime = 0
    let yaw = 0
    let target = 0

    const draw = () => paintRoundedCube(ctx, yaw, theme, mark)

    const resize = () => {
      const size = Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2))
      if (!size) return
      if (canvas.width !== size || canvas.height !== size) {
        canvas.width = size
        canvas.height = size
      }
      draw()
    }

    function update(now: number) {
      const elapsed = lastTime ? now - lastTime : 16
      lastTime = now
      const distance = target - yaw
      const settling = Math.abs(distance) < 0.06
      yaw = settling ? target : yaw + distance * (1 - Math.exp(-elapsed / (target === 0 ? 100 : 65)))
      draw()
      frame = settling ? 0 : requestAnimationFrame(update)
      if (!frame) lastTime = 0
    }

    setYaw.current = (next) => {
      target = next
      if (!frame && Math.abs(target - yaw) > 0.06) frame = requestAnimationFrame(update)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    void loadBrandMarks(markAsset).then((marks) => {
      if (disposed) return
      mark = marks[theme]
      draw()
      canvas.dataset.ready = 'true'
    }).catch(() => {
      // Keep the same cube visible if the SVG fails to load.
      if (!disposed) delete canvas.dataset.ready
    })

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      setYaw.current = null
    }
  }, [theme, canTilt])

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (!canTilt || event.pointerType !== 'mouse') return

    const scene = event.currentTarget
    const { left, width } = scene.getBoundingClientRect()
    const position = (event.clientX - left) / width
    const yaw = Math.min(20, Math.max(-20, (position - 0.5) * 40))
    setYaw.current?.(yaw)
  }

  function resetTilt() {
    setYaw.current?.(0)
  }

  return (
    <div
      ref={sceneRef}
      className={styles.scene}
      aria-hidden="true"
      data-visible={visible}
      onPointerMove={tilt}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
    >
      <div className={styles.paper}>
        <GlassSlab>
          <span className={styles.shadow} />
        </GlassSlab>
      </div>
      <div className={styles.floating}>
        <canvas ref={canvasRef} className={styles.canvas} />
      </div>
    </div>
  )
}
