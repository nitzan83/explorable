import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { STYLE_LABEL, SUBJECT_LABEL } from '../data/styles'
import { nextLesson } from '../data/lessons'
import type { LessonMeta, LessonStep } from '../types'
import { Button } from './ui'

const STEPS: { id: LessonStep; label: string }[] = [
  { id: 1, label: 'Explore' },
  { id: 2, label: 'Challenge' },
  { id: 3, label: 'Intuition' },
]

export function LessonShell({
  meta,
  step,
  solved,
  onStep,
  onReset,
  children,
}: {
  meta: LessonMeta
  step: LessonStep
  solved: boolean
  onStep: (step: LessonStep) => void
  onReset: () => void
  children: ReactNode
}) {
  const upcoming = nextLesson(meta.slug)
  const prompt = step === 1 ? meta.invitation : step === 2 ? meta.challenge : 'You felt it. Here is the name for what just happened.'

  return (
    <div className="lesson-root min-h-dvh" data-style={meta.style}>
      <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-3 pb-6 pt-3 sm:px-5">
        <header className="flex items-center gap-2">
          <Link
            to="/"
            className="tap inline-flex items-center rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3 text-sm"
          >
            Catalog
          </Link>
          <div className="min-w-0 flex-1">
            <div className="truncate font-display text-lg leading-tight sm:text-2xl">{meta.title}</div>
            <div className="truncate text-xs text-[var(--muted)]">
              {SUBJECT_LABEL[meta.subject]} · {STYLE_LABEL[meta.style]}
            </div>
          </div>
          <Button tone="ghost" onClick={onReset}>
            Reset
          </Button>
        </header>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {STEPS.map((item) => {
            const locked = item.id === 3 && !solved
            return (
              <button
                key={item.id}
                type="button"
                disabled={locked}
                onClick={() => onStep(item.id)}
                className={`tap shrink-0 rounded-full px-3 py-2 text-sm ${
                  step === item.id
                    ? 'bg-[var(--accent)] text-[var(--bg)]'
                    : 'border border-[var(--line)] bg-[var(--chip)] text-[var(--fg)]'
                } disabled:opacity-40`}
              >
                {item.id}. {item.label}
              </button>
            )
          })}
        </div>

        <p className="mt-3 text-sm leading-snug text-[var(--fg)] sm:text-base">{prompt}</p>

        <div className="mt-3 flex-1">{children}</div>

        {solved ? (
          <div className="mt-3 rounded-2xl border border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_14%,var(--stage))] px-4 py-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--good)]">Aha!</div>
            <p className="mt-1 text-sm leading-snug">{meta.aha}</p>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="mt-3 rounded-2xl border border-[var(--line)] bg-[var(--chip)] px-4 py-3">
            <p className="text-sm leading-relaxed">{meta.intuition}</p>
            <p className="mt-2 font-mono text-sm text-[var(--accent)]">{meta.formula}</p>
            <Link
              to={`/lesson/${upcoming.slug}`}
              className="tap mt-3 inline-flex items-center rounded-xl bg-[var(--accent)] px-3 py-2 text-sm font-medium text-[var(--bg)]"
            >
              Next: {upcoming.title}
            </Link>
          </div>
        ) : null}

        <nav className="mt-4 flex items-center justify-between gap-2">
          <Button tone="ghost" disabled={step === 1} onClick={() => onStep((step - 1) as LessonStep)}>
            Previous
          </Button>
          <Button
            disabled={step === 2 && !solved}
            onClick={() => {
              if (step === 1) onStep(2)
              else if (step === 2 && solved) onStep(3)
            }}
          >
            {step === 1 ? 'Challenge' : step === 2 ? 'Intuition' : 'Done'}
          </Button>
        </nav>
      </div>
    </div>
  )
}
