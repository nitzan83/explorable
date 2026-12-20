import { useEffect, useMemo, useState } from 'react'
import { Button, Slider, Stage, Stat } from '../components/ui'
import { randInt } from '../lib/math'
import type { LessonPlayProps } from '../types'

export default function BinarySearchLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [n, setN] = useState(32)
  const [target, setTarget] = useState(17)
  const [lo, setLo] = useState(0)
  const [hi, setHi] = useState(31)
  const [probes, setProbes] = useState(0)
  const [found, setFound] = useState(false)
  const [last, setLast] = useState<number | null>(null)
  const [seenStep, setSeenStep] = useState(step)

  const values = useMemo(() => Array.from({ length: n }, (_, i) => i + 1), [n])

  const resetRound = (size: number) => {
    setN(size)
    setTarget(randInt(1, size))
    setLo(0)
    setHi(size - 1)
    setProbes(0)
    setFound(false)
    setLast(null)
  }

  if (step !== seenStep) {
    setSeenStep(step)
    if (step === 2) {
      setN(64)
      setTarget(randInt(1, 64))
      setLo(0)
      setHi(63)
      setProbes(0)
      setFound(false)
      setLast(null)
    }
  }

  const probe = (index: number) => {
    if (found || index < lo || index > hi) return
    const value = values[index]!
    setLast(index)
    setProbes((count) => count + 1)
    if (value === target) {
      setFound(true)
      setLo(index)
      setHi(index)
      return
    }
    if (value < target) setLo(index + 1)
    else setHi(index - 1)
  }

  useEffect(() => {
    if (solved || step !== 2) return
    if (found && probes <= 6) onSolved()
  }, [found, onSolved, probes, solved, step])

  const logBound = Math.ceil(Math.log2(n))

  return (
    <div className="grid gap-3">
      <Stage className="p-3">
        <div className="mb-3 text-center text-sm text-[var(--muted)]">
          Hidden target is somewhere in 1…{n}. Probe a live index.
        </div>
        <div className="flex flex-wrap justify-center gap-1">
          {values.map((value, index) => {
            const live = index >= lo && index <= hi
            const hit = found && value === target
            return (
              <button
                key={value}
                type="button"
                onClick={() => probe(index)}
                className={`tap min-w-10 rounded-lg px-1 font-mono text-xs ${
                  hit
                    ? 'bg-[var(--good)] text-[var(--bg)]'
                    : last === index
                      ? 'bg-[var(--accent-2)] text-[var(--bg)]'
                      : live
                        ? 'bg-[var(--accent)] text-[var(--bg)]'
                        : 'bg-[var(--bg-2)] text-[var(--muted)] opacity-40'
                }`}
              >
                {value}
              </button>
            )
          })}
        </div>
        <div className="mt-4">
          <div className="mb-1 text-xs text-[var(--muted)]">Decision tree depth so far</div>
          <div className="flex gap-1">
            {Array.from({ length: logBound }, (_, i) => (
              <div
                key={i}
                className={`h-3 flex-1 rounded-full ${i < probes ? 'bg-[var(--accent)]' : 'bg-[var(--line)]'}`}
              />
            ))}
          </div>
        </div>
      </Stage>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Probes" value={probes} />
        <Stat label="Linear worst" value={n} />
        <Stat label="⌈log₂ n⌉" value={logBound} />
      </div>

      {step !== 2 ? <Slider label="Array size" value={n} min={8} max={64} step={8} onChange={(size) => resetRound(size)} /> : null}

      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => {
            const mid = Math.floor((lo + hi) / 2)
            probe(mid)
          }}
        >
          Probe midpoint
        </Button>
        <Button tone="ghost" onClick={() => resetRound(n)}>
          New target
        </Button>
      </div>
      {found ? <p className="text-sm text-[var(--good)]">Found {target} in {probes} probes.</p> : null}
      {last !== null && !found ? (
        <p className="text-sm text-[var(--muted)]">
          {values[last]! < target ? 'Too low — left half discarded.' : 'Too high — right half discarded.'}
        </p>
      ) : null}
    </div>
  )
}
