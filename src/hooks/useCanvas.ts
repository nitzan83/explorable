import { useEffect, useRef } from 'react'

type DrawFn = (
  ctx: CanvasRenderingContext2D,
  size: { w: number; h: number },
  time: number,
  dt: number,
) => void

export function useCanvas(draw: DrawFn) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawRef = useRef(draw)

  useEffect(() => {
    drawRef.current = draw
  }, [draw])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const parent = canvas.parentElement
    if (!parent) return

    let frame = 0
    let running = true
    let last = performance.now()

    const resize = () => {
      const rect = parent.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5)
      const w = Math.max(1, Math.floor(rect.width))
      const h = Math.max(1, Math.floor(rect.height))
      const nextW = Math.floor(w * dpr)
      const nextH = Math.floor(h * dpr)
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW
        canvas.height = nextH
      }
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
    }

    const observer = new ResizeObserver(resize)
    observer.observe(parent)
    resize()

    const loop = (now: number) => {
      if (!running) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const ctx = canvas.getContext('2d')
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (ctx && w > 0 && h > 0) {
        const dpr = canvas.width / w
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        drawRef.current(ctx, { w, h }, now / 1000, dt)
      }
      frame = requestAnimationFrame(loop)
    }

    frame = requestAnimationFrame(loop)

    return () => {
      running = false
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [])

  return canvasRef
}

export function canvasPoint(
  event: { clientX: number; clientY: number },
  canvas: HTMLCanvasElement,
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect()
  return { x: event.clientX - rect.left, y: event.clientY - rect.top }
}
