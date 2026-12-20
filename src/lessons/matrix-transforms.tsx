import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Chip, Stage, Stat } from '../components/ui'
import type { LessonPlayProps } from '../types'

type Vec = { x: number; y: number }

const PRESETS: Record<string, { i: Vec; j: Vec }> = {
  Identity: { i: { x: 1, y: 0 }, j: { x: 0, y: 1 } },
  Rotate: { i: { x: 0, y: 1 }, j: { x: -1, y: 0 } },
  Shear: { i: { x: 1, y: 0 }, j: { x: 1, y: 1 } },
  Reflect: { i: { x: -1, y: 0 }, j: { x: 0, y: 1 } },
  Collapse: { i: { x: 1, y: 0.5 }, j: { x: 2, y: 1 } },
}

export default function MatrixLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [iHat, setIHat] = useState<Vec>({ x: 1, y: 0 })
  const [jHat, setJHat] = useState<Vec>({ x: 0, y: 1 })
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useRef<'i' | 'j' | null>(null)


  const det = iHat.x * jHat.y - jHat.x * iHat.y

  useEffect(() => {
    if (solved || step !== 2) return
    if (Math.abs(det) < 0.08 || Math.abs(det + 1) < 0.12) onSolved()
  }, [det, onSolved, solved, step])

  const toScreen = (x: number, y: number) => ({ x: 160 + x * 36, y: 160 - y * 36 })
  const fromEvent = (event: PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0 }
    const rect = svg.getBoundingClientRect()
    const sx = ((event.clientX - rect.left) / rect.width) * 320
    const sy = ((event.clientY - rect.top) / rect.height) * 320
    return { x: (sx - 160) / 36, y: (160 - sy) / 36 }
  }

  const apply = (x: number, y: number) => ({
    x: iHat.x * x + jHat.x * y,
    y: iHat.y * x + jHat.y * y,
  })

  const square = [apply(0, 0), apply(1, 0), apply(1, 1), apply(0, 1)]
    .map((p) => toScreen(p.x, p.y))
    .map((p) => `${p.x},${p.y}`)
    .join(' ')

  const iTip = toScreen(iHat.x, iHat.y)
  const jTip = toScreen(jHat.x, jHat.y)
  const origin = toScreen(0, 0)

  return (
    <div className="grid gap-3">
      <Stage className="stage-grid">
        <svg
          ref={svgRef}
          viewBox="0 0 320 320"
          className="mx-auto block h-auto w-full max-w-[520px] touch-none"
          onPointerMove={(event) => {
            if (!drag.current) return
            const p = fromEvent(event)
            if (drag.current === 'i') setIHat(p)
            else setJHat(p)
          }}
          onPointerUp={() => {
            drag.current = null
          }}
          onPointerLeave={() => {
            drag.current = null
          }}
        >
          {Array.from({ length: 9 }, (_, n) => n - 4).map((k) => {
            const a = apply(k, -4)
            const b = apply(k, 4)
            const c = apply(-4, k)
            const d = apply(4, k)
            const A = toScreen(a.x, a.y)
            const B = toScreen(b.x, b.y)
            const C = toScreen(c.x, c.y)
            const D = toScreen(d.x, d.y)
            return (
              <g key={k} stroke="#c4b394" strokeWidth="1">
                <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} />
                <line x1={C.x} y1={C.y} x2={D.x} y2={D.y} />
              </g>
            )
          })}
          <polygon points={square} fill={det < 0 ? 'rgba(159,18,57,0.28)' : 'rgba(29,78,137,0.25)'} stroke="#1d4e89" />
          <line x1={origin.x} y1={origin.y} x2={iTip.x} y2={iTip.y} stroke="#b45309" strokeWidth="3" />
          <line x1={origin.x} y1={origin.y} x2={jTip.x} y2={jTip.y} stroke="#0f766e" strokeWidth="3" />
          <circle
            cx={iTip.x}
            cy={iTip.y}
            r="12"
            fill="#b45309"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId)
              drag.current = 'i'
            }}
          />
          <circle
            cx={jTip.x}
            cy={jTip.y}
            r="12"
            fill="#0f766e"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId)
              drag.current = 'j'
            }}
          />
          <text x={iTip.x + 10} y={iTip.y - 8} fill="#1e3a5f" fontSize="12">
            î
          </text>
          <text x={jTip.x + 10} y={jTip.y - 8} fill="#1e3a5f" fontSize="12">
            ĵ
          </text>
        </svg>
      </Stage>
      <div className="grid grid-cols-3 gap-2">
        <Stat label="a b" value={`${iHat.x.toFixed(2)} ${jHat.x.toFixed(2)}`} />
        <Stat label="c d" value={`${iHat.y.toFixed(2)} ${jHat.y.toFixed(2)}`} />
        <Stat label="det" value={det.toFixed(2)} />
      </div>
      <div className="flex flex-wrap gap-2">
        {Object.entries(PRESETS).map(([name, preset]) => (
          <Chip
            key={name}
            onClick={() => {
              setIHat(preset.i)
              setJHat(preset.j)
            }}
          >
            {name}
          </Chip>
        ))}
      </div>
    </div>
  )
}
