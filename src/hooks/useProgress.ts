import { useCallback, useState } from 'react'

const KEY = 'explorable-progress-v1'

type ProgressMap = Record<string, { completed: boolean; at: number }>

function readProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as ProgressMap
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressMap>(() =>
    typeof localStorage === 'undefined' ? {} : readProgress(),
  )

  const markComplete = useCallback((slug: string) => {
    setProgress((prev) => {
      if (prev[slug]?.completed) return prev
      const next = { ...prev, [slug]: { completed: true, at: Date.now() } }
      localStorage.setItem(KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const isComplete = useCallback((slug: string) => Boolean(progress[slug]?.completed), [progress])

  const completedCount = Object.values(progress).filter((entry) => entry.completed).length

  return { progress, markComplete, isComplete, completedCount }
}
