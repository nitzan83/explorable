import { useEffect, useMemo, useState } from 'react'
import { Button, Chip, Stage, Stat } from '../components/ui'
import { mean, stdev } from '../lib/math'
import type { LessonPlayProps } from '../types'

type Source = 'uniform' | 'skew' | 'u' | 'custom'

const BINS = 12

function sampleSource(source: Source, custom: number[]): number {
  if (source === 'uniform') return Math.random()
  if (source === 'skew') return Math.random() ** 2
  if (source === 'u') return Math.random() < 0.5 ? Math.random() * 0.25 : 0.75 + Math.random() * 0.25
  const total = custom.reduce((sum, value) => sum + value, 0) || 1
  let pick = Math.random() * total
  for (let i = 0; i < custom.length; i += 1) {
    pick -= custom[i]!
    if (pick <= 0) return (i + Math.random()) / custom.length
  }
  return 0.5
}

function histogram(values: number[], bins: number) {
  const counts = Array.from({ length: bins }, () => 0)
  for (const value of values) {
    const i = Math.min(bins - 1, Math.max(0, Math.floor(value * bins)))
    counts[i] += 1
  }
  return counts
}

export default function CentralLimitLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [source, setSource] = useState<Source>('u')
  const [custom, setCustom] = useState<number[]>(() => Array.from({ length: BINS }, () => 1))
  const [n, setN] = useState(1)
  const [means, setMeans] = useState<number[]>([])


  const drop = (count: number) => {
    const next: number[] = []
    for (let i = 0; i < count; i += 1) {
      let sum = 0
      for (let k = 0; k < n; k += 1) sum += sampleSource(source, custom)
      next.push(sum / n)
    }
    setMeans((prev) => [...prev, ...next].slice(-4000))
  }

  const bars = useMemo(() => histogram(means, 16), [means])
  const sourceBars = useMemo(() => {
    if (source === 'custom') return custom
    return histogram(
      Array.from({ length: 480 }, () => sampleSource(source, custom)),
      BINS,
    )
  }, [source, custom])
  const maxBar = Math.max(1, ...bars)
  const maxSource = Math.max(1, ...sourceBars)
  const mu = mean(means)
  const sd = stdev(means)

  useEffect(() => {
    if (solved || step !== 2) return
    if (source === 'u' && n >= 15 && means.length >= 200) {
      const mid = bars.slice(5, 11).reduce((sum, value) => sum + value, 0)
      const edge = bars[0]! + bars[1]! + bars[14]! + bars[15]!
      if (mid > edge * 2) onSolved()
    }
  }, [bars, means.length, n, onSolved, solved, source, step])

  return (
    <div className="grid gap-3">
      <Stage className="p-3">
        <div className="text-xs text-[var(--muted)]">Sample means</div>
        <div className="mt-2 flex h-40 items-end gap-1">
          {bars.map((count, i) => (
            <div key={i} className="flex-1 rounded-t bg-[var(--accent)]" style={{ height: `${(count / maxBar) * 100}%` }} />
          ))}
        </div>
        <div className="mt-3 text-xs text-[var(--muted)]">Source shape {source === 'custom' ? '(tap bars)' : ''}</div>
        <div className="mt-1 flex h-16 items-end gap-1">
          {sourceBars.map((count, i) => (
            <button
              key={i}
              type="button"
              className="flex-1 rounded-t bg-[var(--accent-2)]"
              style={{ height: `${Math.max(8, (count / maxSource) * 100)}%` }}
              onClick={() => {
                if (source !== 'custom') return
                setCustom((prev) => prev.map((value, idx) => (idx === i ? (value % 6) + 1 : value)))
              }}
            />
          ))}
        </div>
      </Stage>
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Means drawn" value={means.length} />
        <Stat label="Mean" value={means.length ? mu.toFixed(3) : '—'} />
        <Stat label="Std dev" value={means.length ? sd.toFixed(3) : '—'} />
      </div>
      <div className="flex flex-wrap gap-2">
        {(['uniform', 'skew', 'u', 'custom'] as const).map((item) => (
          <Chip
            key={item}
            active={source === item}
            onClick={() => {
              setSource(item)
              setMeans([])
            }}
          >
            {item === 'u' ? 'Bimodal U' : item === 'skew' ? 'Skewed right' : item}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {[1, 2, 5, 15, 30].map((size) => (
          <Chip
            key={size}
            active={n === size}
            onClick={() => {
              setN(size)
              setMeans([])
            }}
          >
            n = {size}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => drop(1)}>Drop 1</Button>
        <Button onClick={() => drop(50)}>Drop 50</Button>
        <Button tone="warn" onClick={() => drop(500)}>
          Drop 500
        </Button>
      </div>
    </div>
  )
}
