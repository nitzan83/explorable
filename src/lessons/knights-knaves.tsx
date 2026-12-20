import { useEffect, useMemo, useState } from 'react'
import { Button, Stage } from '../components/ui'
import type { LessonPlayProps } from '../types'

type Role = 'knight' | 'knave'
type World = Record<'A' | 'B' | 'C', Role>

type Puzzle = {
  title: string
  statements: { who: 'A' | 'B' | 'C'; text: string; eval: (world: World) => boolean }[]
}

const PUZZLES: Puzzle[] = [
  {
    title: 'Puzzle 1 · warm-up',
    statements: [
      { who: 'A', text: 'B is a knave.', eval: (w) => w.B === 'knave' },
      { who: 'B', text: 'A and C are the same type.', eval: (w) => w.A === w.C },
      { who: 'C', text: 'A is a knight.', eval: (w) => w.A === 'knight' },
    ],
  },
  {
    title: 'Puzzle 2 · mixed claims',
    statements: [
      { who: 'A', text: 'C is a knave.', eval: (w) => w.C === 'knave' },
      { who: 'B', text: 'A is a knave.', eval: (w) => w.A === 'knave' },
      { who: 'C', text: 'B and I are different types.', eval: (w) => w.B !== w.C },
    ],
  },
  {
    title: 'Puzzle 3 · the hard one',
    statements: [
      { who: 'A', text: 'Exactly one of us is a knight.', eval: (w) => [w.A, w.B, w.C].filter((r) => r === 'knight').length === 1 },
      { who: 'B', text: 'A is a knave.', eval: (w) => w.A === 'knave' },
      { who: 'C', text: 'A and B are the same type.', eval: (w) => w.A === w.B },
    ],
  },
]

function consistent(puzzle: Puzzle, world: World) {
  return puzzle.statements.every((statement) => {
    const truth = statement.eval(world)
    return world[statement.who] === 'knight' ? truth : !truth
  })
}

function countWorlds(puzzle: Puzzle) {
  const roles: Role[] = ['knight', 'knave']
  let count = 0
  for (const A of roles) for (const B of roles) for (const C of roles) if (consistent(puzzle, { A, B, C })) count += 1
  return count
}

export default function KnightsLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [puzzleIndex, setPuzzleIndex] = useState(0)
  const [world, setWorld] = useState<World>({ A: 'knight', B: 'knight', C: 'knight' })
  const [cleared, setCleared] = useState(0)


  const puzzle = PUZZLES[puzzleIndex]!
  const ok = consistent(puzzle, world)
  const worlds = useMemo(() => countWorlds(puzzle), [puzzle])

  useEffect(() => {
    if (solved || step !== 2) return
    if (cleared >= 3) onSolved()
  }, [cleared, onSolved, solved, step])

  const flip = (who: 'A' | 'B' | 'C') => {
    setWorld((prev) => ({ ...prev, [who]: prev[who] === 'knight' ? 'knave' : 'knight' }))
  }

  return (
    <div className="grid gap-3">
      <Stage className="p-3">
        <div className="mb-3 text-sm text-[var(--muted)]">{puzzle.title}</div>
        <div className="grid gap-2">
          {(['A', 'B', 'C'] as const).map((who) => {
            const statement = puzzle.statements.find((item) => item.who === who)!
            const truth = statement.eval(world)
            const good = world[who] === 'knight' ? truth : !truth
            return (
              <button
                key={who}
                type="button"
                onClick={() => flip(who)}
                className="tap rounded-2xl border border-[var(--line)] bg-[var(--chip)] p-3 text-left"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-display text-xl">
                    {who} · {world[who] === 'knight' ? 'Knight' : 'Knave'}
                  </div>
                  <span className={good ? 'text-[var(--good)]' : 'text-[var(--bad)]'}>{good ? '✓ consistent' : '✗ contradiction'}</span>
                </div>
                <p className="mt-1 text-sm">“{statement.text}”</p>
              </button>
            )
          })}
        </div>
      </Stage>
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--chip)] px-3 py-2 text-sm">
        Consistent worlds remaining if you searched all 8: {worlds}. Current assignment is {ok ? 'possible' : 'impossible'}.
      </div>
      {step === 2 ? (
        <Button
          disabled={!ok}
          onClick={() => {
            const next = cleared + 1
            setCleared(next)
            if (puzzleIndex < PUZZLES.length - 1) {
              setPuzzleIndex(puzzleIndex + 1)
              setWorld({ A: 'knight', B: 'knight', C: 'knight' })
            }
          }}
        >
          Lock this solution ({cleared}/3)
        </Button>
      ) : null}
    </div>
  )
}
