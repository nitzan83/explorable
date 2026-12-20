import { useEffect, useRef, useState } from 'react'
import { Chip, Slider, Stage, Stat } from '../components/ui'
import { canvasPoint, useCanvas } from '../hooks/useCanvas'
import type { LessonPlayProps } from '../types'

export default function WaveLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [mode, setMode] = useState<'tank' | 'beats'>('tank')
  const [f1, setF1] = useState(2.2)
  const [f2, setF2] = useState(2.6)
  const sources = useRef({ a: { x: 0.32, y: 0.5 }, b: { x: 0.68, y: 0.5 } })
  const sensor = useRef({ x: 0.5, y: 0.28 })
  const drag = useRef<'a' | 'b' | null>(null)
  const modeRef = useRef(mode)
  const f1Ref = useRef(f1)
  const f2Ref = useRef(f2)
  const nodeScore = useRef(0)
  useEffect(() => {
    modeRef.current = mode
    f1Ref.current = f1
    f2Ref.current = f2
  }, [mode, f1, f2])


  const canvasRef = useCanvas((ctx, { w, h }, t) => {
    ctx.fillStyle = '#070b18'
    ctx.fillRect(0, 0, w, h)
    if (modeRef.current === 'tank') {
      const img = ctx.createImageData(Math.floor(w / 3), Math.floor(h / 3))
      const a = sources.current.a
      const b = sources.current.b
      for (let y = 0; y < img.height; y += 1) {
        for (let x = 0; x < img.width; x += 1) {
          const px = x / img.width
          const py = y / img.height
          const d1 = Math.hypot(px - a.x, py - a.y)
          const d2 = Math.hypot(px - b.x, py - b.y)
          const wave = Math.sin(28 * d1 - t * 6) / (0.25 + d1) + Math.sin(28 * d2 - t * 6) / (0.25 + d2)
          const v = Math.max(0, Math.min(255, 128 + wave * 50))
          const i = (y * img.width + x) * 4
          img.data[i] = 40
          img.data[i + 1] = v
          img.data[i + 2] = 180
          img.data[i + 3] = 255
        }
      }
      const off = document.createElement('canvas')
      off.width = img.width
      off.height = img.height
      off.getContext('2d')!.putImageData(img, 0, 0)
      ctx.imageSmoothingEnabled = true
      ctx.drawImage(off, 0, 0, w, h)

      const drawSrc = (p: { x: number; y: number }, color: string) => {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(p.x * w, p.y * h, 10, 0, Math.PI * 2)
        ctx.fill()
      }
      drawSrc(a, '#7dd3fc')
      drawSrc(b, '#fbbf24')
      ctx.strokeStyle = '#fb7185'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(sensor.current.x * w, sensor.current.y * h, 8, 0, Math.PI * 2)
      ctx.stroke()

      const d1 = Math.hypot(sensor.current.x - a.x, sensor.current.y - a.y)
      const d2 = Math.hypot(sensor.current.x - b.x, sensor.current.y - b.y)
      const amp = Math.abs(Math.sin(28 * d1 - t * 6) / (0.25 + d1) + Math.sin(28 * d2 - t * 6) / (0.25 + d2))
      nodeScore.current = amp < 0.35 ? nodeScore.current + 1 : 0
    } else {
      const mid = h * 0.55
      ctx.strokeStyle = '#7dd3fc'
      ctx.beginPath()
      for (let x = 0; x < w; x += 2) {
        const y =
          mid +
          28 * Math.sin((x / w) * Math.PI * 8 - t * f1Ref.current * 4) +
          28 * Math.sin((x / w) * Math.PI * 8 - t * f2Ref.current * 4)
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.strokeStyle = 'rgba(251,191,36,0.8)'
      ctx.beginPath()
      for (let x = 0; x < w; x += 2) {
        const env = 56 * Math.abs(Math.cos((t * Math.abs(f1Ref.current - f2Ref.current) * 2) + x * 0.01))
        const y = mid - env
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
  })

  useEffect(() => {
    if (solved || step !== 2) return
    const id = window.setInterval(() => {
      const beat = Math.abs(f1 - f2)
      const beatOk = mode === 'beats' && beat > 0.15 && beat < 0.8
      const nodeOk = mode === 'tank' && nodeScore.current > 20
      if (beatOk || nodeOk) onSolved()
    }, 150)
    return () => window.clearInterval(id)
  }, [f1, f2, mode, onSolved, solved, step])

  return (
    <div className="grid gap-3">
      <Stage className="h-[min(52vh,420px)] min-h-[250px]">
        <canvas
          ref={canvasRef}
          className="block h-full w-full touch-none"
          onPointerDown={(event) => {
            const canvas = canvasRef.current
            if (!canvas || mode !== 'tank') return
            const p = canvasPoint(event, canvas)
            const ax = sources.current.a.x * canvas.clientWidth
            const ay = sources.current.a.y * canvas.clientHeight
            const bx = sources.current.b.x * canvas.clientWidth
            const by = sources.current.b.y * canvas.clientHeight
            if (Math.hypot(p.x - ax, p.y - ay) < 22) drag.current = 'a'
            else if (Math.hypot(p.x - bx, p.y - by) < 22) drag.current = 'b'
            canvas.setPointerCapture(event.pointerId)
          }}
          onPointerMove={(event) => {
            const canvas = canvasRef.current
            if (!canvas || !drag.current) return
            const p = canvasPoint(event, canvas)
            sources.current[drag.current] = {
              x: Math.min(0.92, Math.max(0.08, p.x / canvas.clientWidth)),
              y: Math.min(0.92, Math.max(0.08, p.y / canvas.clientHeight)),
            }
          }}
          onPointerUp={() => {
            drag.current = null
          }}
        />
      </Stage>
      <div className="flex flex-wrap gap-2">
        <Chip active={mode === 'tank'} onClick={() => setMode('tank')}>
          Ripple tank
        </Chip>
        <Chip active={mode === 'beats'} onClick={() => setMode('beats')}>
          Beat mixer
        </Chip>
      </div>
      <Stat label="Beat |f1−f2|" value={Math.abs(f1 - f2).toFixed(2)} />
      {mode === 'beats' ? (
        <>
          <Slider label="f1" value={f1} min={1} max={4} step={0.05} display={f1.toFixed(2)} onChange={setF1} />
          <Slider label="f2" value={f2} min={1} max={4} step={0.05} display={f2.toFixed(2)} onChange={setF2} />
        </>
      ) : (
        <p className="text-sm text-[var(--muted)]">Drag the cyan and gold sources. The pink ring is the sensor.</p>
      )}
    </div>
  )
}
