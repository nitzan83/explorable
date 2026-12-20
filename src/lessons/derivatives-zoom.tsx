import { useEffect, useMemo, useState } from 'react'
import { Chip, Slider, Stage, Stat } from '../components/ui'
import { useCanvas } from '../hooks/useCanvas'
import type { LessonPlayProps } from '../types'

type FnId = 'square' | 'sine' | 'cubic'

const FNS: Record<FnId, { f: (x: number) => number; df: (x: number) => number; label: string }> = {
  square: { f: (x) => x * x, df: (x) => 2 * x, label: 'x²' },
  sine: { f: (x) => Math.sin(x), df: (x) => Math.cos(x), label: 'sin x' },
  cubic: { f: (x) => x * x * x - x, df: (x) => 3 * x * x - 1, label: 'x³ − x' },
}

export default function DerivativesLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [fnId, setFnId] = useState<FnId>('square')
  const [x, setX] = useState(0.8)
  const [zoom, setZoom] = useState(1)
  const [h, setH] = useState(0.8)
  const fn = FNS[fnId]
  const slope = (fn.f(x + h) - fn.f(x)) / h
  const deriv = fn.df(x)


  useEffect(() => {
    if (solved || step !== 2) return
    if (Math.abs(deriv) < 0.06) onSolved()
  }, [deriv, onSolved, solved, step])

  const canvasRef = useCanvas((ctx, { w, h: height }) => {
    ctx.fillStyle = '#fffdf6'
    ctx.fillRect(0, 0, w, height)
    ctx.strokeStyle = '#e7e0cc'
    for (let gx = 0; gx < w; gx += 24) {
      ctx.beginPath()
      ctx.moveTo(gx, 0)
      ctx.lineTo(gx, height)
      ctx.stroke()
    }
    const cx = w / 2
    const cy = height / 2
    const span = 4 / zoom
    const toX = (xv: number) => cx + ((xv - x) / span) * (w * 0.45)
    const y0 = fn.f(x)
    const toY = (yv: number) => cy - ((yv - y0) / span) * (height * 0.45)

    ctx.strokeStyle = '#1d4ed8'
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let px = 0; px <= w; px += 2) {
      const xv = x + ((px - cx) / (w * 0.45)) * span
      const yv = fn.f(xv)
      if (px === 0) ctx.moveTo(px, toY(yv))
      else ctx.lineTo(px, toY(yv))
    }
    ctx.stroke()

    ctx.strokeStyle = '#b91c1c'
    ctx.beginPath()
    ctx.moveTo(toX(x - span), toY(y0 + deriv * -span))
    ctx.lineTo(toX(x + span), toY(y0 + deriv * span))
    ctx.stroke()

    ctx.strokeStyle = '#a16207'
    ctx.setLineDash([5, 4])
    ctx.beginPath()
    ctx.moveTo(toX(x), toY(fn.f(x)))
    ctx.lineTo(toX(x + h), toY(fn.f(x + h)))
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = '#1d4ed8'
    ctx.beginPath()
    ctx.arc(toX(x), toY(fn.f(x)), 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#a16207'
    ctx.beginPath()
    ctx.arc(toX(x + h), toY(fn.f(x + h)), 5, 0, Math.PI * 2)
    ctx.fill()
  })

  const hint = useMemo(() => Math.abs(slope - deriv).toFixed(3), [slope, deriv])

  return (
    <div className="grid gap-3">
      <Stage className="paper-rules h-[min(48vh,380px)] min-h-[230px]">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </Stage>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(FNS) as FnId[]).map((id) => (
          <Chip key={id} active={fnId === id} onClick={() => setFnId(id)}>
            {FNS[id].label}
          </Chip>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Stat label="f'(x)" value={deriv.toFixed(3)} />
        <Stat label="secant" value={slope.toFixed(3)} />
        <Stat label="|Δ|" value={hint} />
      </div>
      <Slider label="x" value={x} min={-2.4} max={2.4} step={0.01} display={x.toFixed(2)} onChange={setX} />
      <Slider label="Zoom" value={zoom} min={1} max={40} step={0.5} display={`${zoom.toFixed(1)}×`} onChange={setZoom} />
      <Slider label="Secant h" value={h} min={0.02} max={1.4} step={0.01} display={h.toFixed(2)} onChange={setH} />
    </div>
  )
}
