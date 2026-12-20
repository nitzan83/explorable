import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LESSONS } from '../data/lessons'
import { STYLES, STYLE_LABEL, SUBJECTS, SUBJECT_LABEL } from '../data/styles'
import { useProgress } from '../hooks/useProgress'
import type { StyleId, SubjectId } from '../types'
import { MiniPreview } from './MiniPreview'

export function HomePage() {
  const navigate = useNavigate()
  const { isComplete, completedCount } = useProgress()
  const [subject, setSubject] = useState<SubjectId | 'all'>('all')
  const [style, setStyle] = useState<StyleId | 'all'>('all')

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: LESSONS.length }
    for (const lesson of LESSONS) map[lesson.subject] = (map[lesson.subject] ?? 0) + 1
    return map
  }, [])

  const visible = LESSONS.filter((lesson) => {
    if (subject !== 'all' && lesson.subject !== subject) return false
    if (style !== 'all' && lesson.style !== style) return false
    return true
  })

  const featured = LESSONS[0]!

  return (
    <div className="min-h-dvh bg-[#f3eee4] text-[#1c1917]">
      <div className="mx-auto w-full max-w-6xl px-3 py-5 sm:px-6">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="font-display text-4xl tracking-tight sm:text-5xl">Explorable</div>
            <p className="mt-1 max-w-xl text-sm text-[#6b6258] sm:text-base">
              Poke a live model, solve one challenge, then keep the idea.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-white px-3 py-2 text-sm text-[#6b6258] shadow-sm">
              {completedCount}/{LESSONS.length} solved
            </div>
            <button
              type="button"
              className="tap rounded-full bg-[#1f2a44] px-4 py-2 text-sm font-medium text-[#f8f1de]"
              onClick={() => {
                const pick = LESSONS[Math.floor(Math.random() * LESSONS.length)]!
                navigate(`/lesson/${pick.slug}`)
              }}
            >
              Surprise me
            </button>
          </div>
        </header>

        <Link
          to={`/lesson/${featured.slug}`}
          className="mt-5 grid overflow-hidden rounded-3xl bg-[#0b1220] text-[#e5eefc] shadow-lg sm:grid-cols-[1.1fr_0.9fr]"
        >
          <div className="p-5 sm:p-7">
            <div className="text-xs uppercase tracking-[0.18em] text-[#22d3ee]">Featured</div>
            <h2 className="mt-2 font-display text-3xl">{featured.title}</h2>
            <p className="mt-2 max-w-md text-sm text-[#93a4c3]">{featured.blurb}</p>
            <div className="mt-4 inline-flex rounded-full bg-[#22d3ee] px-3 py-2 text-sm font-medium text-[#070b14]">
              Open the buckets
            </div>
          </div>
          <div className="min-h-36 p-4">
            <MiniPreview slug={featured.slug} style={featured.style} />
          </div>
        </Link>

        <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
          {SUBJECTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubject(item.id)}
              className={`tap shrink-0 rounded-full px-3 py-2 text-sm ${
                subject === item.id ? 'bg-[#1f2a44] text-white' : 'bg-white text-[#1c1917]'
              }`}
            >
              {item.label} {counts[item.id] ?? 0}
            </button>
          ))}
        </div>

        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setStyle('all')}
            className={`tap shrink-0 rounded-full px-3 py-2 text-sm ${
              style === 'all' ? 'bg-[#4338ca] text-white' : 'bg-white text-[#1c1917]'
            }`}
          >
            All styles
          </button>
          {STYLES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStyle(item.id)}
              className={`tap shrink-0 rounded-full px-3 py-2 text-sm ${
                style === item.id ? 'bg-[#4338ca] text-white' : 'bg-white text-[#1c1917]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((lesson) => (
            <Link
              key={lesson.slug}
              to={`/lesson/${lesson.slug}`}
              className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#e7dccb]"
            >
              <div className="h-28 p-2">
                <MiniPreview slug={lesson.slug} style={lesson.style} />
              </div>
              <div className="px-4 pb-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-xl leading-tight">{lesson.title}</h3>
                  {isComplete(lesson.slug) ? (
                    <span className="rounded-full bg-[#d1fae5] px-2 py-1 text-xs font-medium text-[#047857]">
                      Solved
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-sm text-[#6b6258]">{lesson.blurb}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-[#f3eee4] px-2 py-1">{SUBJECT_LABEL[lesson.subject]}</span>
                  <span className="rounded-full bg-[#eef2ff] px-2 py-1 text-[#3730a3]">{STYLE_LABEL[lesson.style]}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
