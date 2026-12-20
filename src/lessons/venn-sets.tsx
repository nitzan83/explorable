import { useEffect, useMemo, useState } from 'react'
import { Button, Chip, Stage } from '../components/ui'
import type { LessonPlayProps } from '../types'

const REGIONS = [
  { id: 1, label: 'A only', x: 78, y: 92 },
  { id: 2, label: 'B only', x: 162, y: 92 },
  { id: 4, label: 'C only', x: 120, y: 168 },
  { id: 3, label: 'A∩B', x: 120, y: 86 },
  { id: 5, label: 'A∩C', x: 92, y: 132 },
  { id: 6, label: 'B∩C', x: 148, y: 132 },
  { id: 7, label: 'A∩B∩C', x: 120, y: 118 },
  { id: 0, label: 'outside', x: 28, y: 28 },
] as const

type Expr = { id: string; label: string; test: (mask: number) => boolean }

const EXPRS: Expr[] = [
  { id: 'ab', label: 'A ∩ B', test: (m) => (m & 1) !== 0 && (m & 2) !== 0 },
  { id: 'aub', label: 'A ∪ B', test: (m) => (m & 1) !== 0 || (m & 2) !== 0 },
  { id: 'not-aub', label: '¬(A ∪ B)', test: (m) => (m & 1) === 0 && (m & 2) === 0 },
  { id: 'demorgan', label: '¬A ∩ ¬B', test: (m) => (m & 1) === 0 && (m & 2) === 0 },
  { id: 'diff', label: '(A ∪ B) \\ C', test: (m) => ((m & 1) !== 0 || (m & 2) !== 0) && (m & 4) === 0 },
]

const TARGETS = ['ab', 'not-aub', 'diff']

function maskSet(expr: Expr) {
  return REGIONS.filter((region) => expr.test(region.id)).map((region) => region.id)
}

export default function VennLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [selected, setSelected] = useState<number[]>([])
  const [targetIndex, setTargetIndex] = useState(0)
  const [matched, setMatched] = useState<string[]>([])


  const target = EXPRS.find((expr) => expr.id === TARGETS[targetIndex])!

  const toggle = (id: number) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const applyExpr = (expr: Expr) => {
    setSelected(maskSet(expr))
  }

  const check = () => {
    const want = maskSet(target).slice().sort().join(',')
    const got = selected.slice().sort().join(',')
    if (want === got) {
      const nextMatched = [...matched, target.id]
      setMatched(nextMatched)
      setSelected([])
      setTargetIndex((value) => Math.min(TARGETS.length - 1, value + 1))
    }
  }

  useEffect(() => {
    if (solved || step !== 2) return
    if (matched.length >= 3) onSolved()
  }, [matched.length, onSolved, solved, step])

  const fill = useMemo(() => new Set(selected), [selected])

  return (
    <div className="grid gap-3">
      <Stage className="p-2">
        <svg viewBox="0 0 240 220" className="mx-auto block h-auto w-full max-w-[480px] touch-none">
          <circle cx="96" cy="92" r="52" fill="#2563eb" opacity="0.28" />
          <circle cx="144" cy="92" r="52" fill="#db2777" opacity="0.28" />
          <circle cx="120" cy="138" r="52" fill="#eab308" opacity="0.28" />
          {REGIONS.map((region) => (
            <g key={region.id} onClick={() => toggle(region.id)} className="cursor-pointer">
              <circle cx={region.x} cy={region.y} r="16" fill={fill.has(region.id) ? '#111827' : 'transparent'} opacity={fill.has(region.id) ? 0.28 : 1} />
              <text x={region.x} y={region.y + 4} textAnchor="middle" fontSize="9" fill="#2a2118">
                {region.label}
              </text>
            </g>
          ))}
        </svg>
      </Stage>
      <div className="flex flex-wrap gap-2">
        {EXPRS.map((expr) => (
          <Chip key={expr.id} onClick={() => applyExpr(expr)}>
            {expr.label}
          </Chip>
        ))}
      </div>
      {step === 2 ? (
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--chip)] p-3">
          <div className="text-sm">
            Target {Math.min(matched.length + 1, 3)} / 3: shade <span className="font-mono">{target.label}</span>
          </div>
          <div className="mt-2 flex gap-2">
            <Button onClick={check}>Check shading</Button>
            <Button tone="ghost" onClick={() => setSelected([])}>
              Clear
            </Button>
          </div>
          <p className="mt-2 text-xs text-[var(--muted)]">Matched: {matched.length ? matched.join(', ') : 'none yet'}</p>
        </div>
      ) : (
        <p className="text-sm text-[var(--muted)]">Tap a region to toggle its ink, or stamp an expression chip.</p>
      )}
    </div>
  )
}
