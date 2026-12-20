import { useEffect, useMemo, useState } from 'react'
import { Button, Slider, Stage, Stat } from '../components/ui'
import type { LessonPlayProps } from '../types'

type Kind = 'tp' | 'fp' | 'fn' | 'tn'

export default function BayesLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [prev, setPrev] = useState(1)
  const [sens, setSens] = useState(90)
  const [fpr, setFpr] = useState(9)
  const [guess, setGuess] = useState(50)
  const [revealed, setRevealed] = useState(false)
  const [predicted, setPredicted] = useState(false)


  const people = useMemo(() => {
    const n = 100
    const sick = Math.round((prev / 100) * n)
    const tp = Math.round(sick * (sens / 100))
    const fn = sick - tp
    const healthy = n - sick
    const fp = Math.round(healthy * (fpr / 100))
    const tn = healthy - fp
    const kinds: Kind[] = [
      ...Array.from({ length: tp }, () => 'tp' as const),
      ...Array.from({ length: fp }, () => 'fp' as const),
      ...Array.from({ length: fn }, () => 'fn' as const),
      ...Array.from({ length: tn }, () => 'tn' as const),
    ]
    while (kinds.length < n) kinds.push('tn')
    return kinds.slice(0, n)
  }, [prev, sens, fpr])

  const counts = useMemo(() => {
    const tp = people.filter((k) => k === 'tp').length
    const fp = people.filter((k) => k === 'fp').length
    const posterior = tp + fp === 0 ? 0 : (100 * tp) / (tp + fp)
    return { tp, fp, posterior }
  }, [people])

  useEffect(() => {
    if (solved || step !== 2) return
    if (predicted && Math.abs(guess - counts.posterior) <= 5 && counts.posterior > 50) onSolved()
  }, [counts.posterior, guess, onSolved, predicted, solved, step])

  const color: Record<Kind, string> = {
    tp: '#e11d48',
    fp: '#4338ca',
    fn: '#fb7185',
    tn: '#d6d3d1',
  }

  return (
    <div className="grid gap-3">
      <Stage className="p-3">
        <div className="grid grid-cols-10 gap-1.5">
          {people.map((kind, i) => (
            <div
              key={i}
              className="aspect-square rounded-full"
              style={{ background: color[kind] }}
              title={kind}
            />
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-3 text-xs text-[var(--muted)]">
          <span>● true positive</span>
          <span className="text-[#4338ca]">● false positive</span>
          <span className="text-[#fb7185]">● false negative</span>
          <span>● true negative</span>
        </div>
      </Stage>
      <div className="grid grid-cols-3 gap-2">
        <Stat label="True +" value={counts.tp} />
        <Stat label="False +" value={counts.fp} />
        <Stat label="P(D|+)" value={step === 2 && !revealed ? '??' : `${counts.posterior.toFixed(1)}%`} />
      </div>
      <Slider label="Prevalence" value={prev} min={0.5} max={20} step={0.5} display={`${prev}%`} onChange={setPrev} />
      <Slider label="Sensitivity" value={sens} min={70} max={99} display={`${sens}%`} onChange={setSens} />
      <Slider label="False positive rate" value={fpr} min={1} max={20} display={`${fpr}%`} onChange={setFpr} />
      {step === 2 ? (
        <div className="grid gap-2 rounded-2xl border border-[var(--line)] bg-[var(--chip)] p-3">
          <Slider label="Your prediction" value={guess} min={0} max={100} display={`${guess}%`} onChange={setGuess} />
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => {
                setPredicted(true)
                setRevealed(true)
              }}
            >
              Reveal posterior
            </Button>
            <span className="self-center text-sm text-[var(--muted)]">
              Then raise prevalence until a positive is more often true.
            </span>
          </div>
          {revealed ? (
            <p className="text-sm">
              Actual P(D|+) = {counts.posterior.toFixed(1)}%. Your guess was {guess}%.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
