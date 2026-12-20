import { Suspense, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { LESSON_BY_SLUG } from '../data/lessons'
import { useProgress } from '../hooks/useProgress'
import { LESSON_VIEWS } from '../lessons/registry'
import type { LessonStep } from '../types'
import { LessonShell } from './LessonShell'

function LessonSession({ slug }: { slug: string }) {
  const meta = LESSON_BY_SLUG[slug]
  const View = LESSON_VIEWS[slug]
  const { markComplete } = useProgress()
  const [step, setStep] = useState<LessonStep>(1)
  const [solved, setSolved] = useState(false)
  const [resetToken, setResetToken] = useState(0)

  if (!meta || !View) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#f3eee4] p-6">
        <div className="text-center">
          <p>That lesson is not in the catalog.</p>
          <Link to="/" className="mt-3 inline-block underline">
            Back to Explorable
          </Link>
        </div>
      </div>
    )
  }

  return (
    <LessonShell
      meta={meta}
      step={step}
      solved={solved}
      onStep={setStep}
      onReset={() => {
        setStep(1)
        setSolved(false)
        setResetToken((value) => value + 1)
      }}
    >
      <Suspense fallback={<div className="rounded-2xl border border-[var(--line)] p-6 text-sm">Loading model…</div>}>
        <View
          key={resetToken}
          step={step}
          solved={solved}
          resetToken={resetToken}
          onSolved={() => {
            setSolved(true)
            markComplete(meta.slug)
          }}
        />
      </Suspense>
    </LessonShell>
  )
}

export function LessonPage() {
  const { slug = '' } = useParams()
  return <LessonSession key={slug} slug={slug} />
}
