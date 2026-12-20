import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Chip, Stage, Stat } from '../components/ui'
import type { LessonPlayProps } from '../types'

const COLS = 11
const ROWS = 9

type Cell = { wall: boolean; mud: boolean }
type Algo = 'bfs' | 'dijkstra' | 'astar'
type Point = { x: number; y: number }

function idx(x: number, y: number) {
  return y * COLS + x
}

function neighbors(x: number, y: number): Point[] {
  return [
    { x: x + 1, y },
    { x: x - 1, y },
    { x, y: y + 1 },
    { x, y: y - 1 },
  ].filter((p) => p.x >= 0 && p.y >= 0 && p.x < COLS && p.y < ROWS)
}

function heuristic(a: Point, b: Point) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y)
}

function emptyGrid(): Cell[] {
  return Array.from({ length: COLS * ROWS }, () => ({ wall: false, mud: false }))
}

type SearchState = {
  visited: boolean[]
  parent: number[]
  dist: number[]
  frontier: number[]
  done: boolean
  path: number[]
}

function startSearch(start: Point): SearchState {
  const n = COLS * ROWS
  const dist = Array.from({ length: n }, () => Infinity)
  dist[idx(start.x, start.y)] = 0
  return {
    visited: Array.from({ length: n }, () => false),
    parent: Array.from({ length: n }, () => -1),
    dist,
    frontier: [idx(start.x, start.y)],
    done: false,
    path: [],
  }
}

function stepSearch(state: SearchState, grid: Cell[], goal: Point, algo: Algo): SearchState {
  if (state.done || state.frontier.length === 0) return { ...state, done: true }
  const next = {
    visited: [...state.visited],
    parent: [...state.parent],
    dist: [...state.dist],
    frontier: [...state.frontier],
    done: false,
    path: [...state.path],
  }

  let bestI = 0
  let bestScore = Infinity
  next.frontier.forEach((id, i) => {
    const x = id % COLS
    const y = Math.floor(id / COLS)
    const g = next.dist[id]!
    const score = algo === 'bfs' ? g : algo === 'dijkstra' ? g : g + heuristic({ x, y }, goal)
    if (score < bestScore) {
      bestScore = score
      bestI = i
    }
  })

  const current = next.frontier.splice(bestI, 1)[0]!
  if (next.visited[current]) return stepSearch(next, grid, goal, algo)
  next.visited[current] = true
  const cx = current % COLS
  const cy = Math.floor(current / COLS)

  if (cx === goal.x && cy === goal.y) {
    const path: number[] = []
    let walk = current
    while (walk !== -1) {
      path.push(walk)
      walk = next.parent[walk]!
    }
    next.path = path.reverse()
    next.done = true
    return next
  }

  for (const nb of neighbors(cx, cy)) {
    const id = idx(nb.x, nb.y)
    if (grid[id]!.wall || next.visited[id]) continue
    const stepCost = algo === 'bfs' ? 1 : grid[id]!.mud ? 5 : 1
    const cand = next.dist[current]! + stepCost
    if (cand < next.dist[id]!) {
      next.dist[id] = cand
      next.parent[id] = current
      if (!next.frontier.includes(id)) next.frontier.push(id)
    }
  }
  return next
}

function runAll(grid: Cell[], start: Point, goal: Point, algo: Algo) {
  let state = startSearch(start)
  let guard = 0
  while (!state.done && guard < 400) {
        state = stepSearch(state, grid, goal, algo)
    guard += 1
  }
  const visited = state.visited.filter(Boolean).length
  const cost = state.path.reduce((sum, id, i) => {
    if (i === 0) return 0
    return sum + (grid[id]!.mud ? 5 : 1)
  }, 0)
  return { visited, cost, path: state.path, found: state.path.length > 0 }
}

export default function PathfindingLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [grid, setGrid] = useState<Cell[]>(emptyGrid)
  const [start, setStart] = useState<Point>({ x: 1, y: 4 })
  const [goal, setGoal] = useState<Point>({ x: 9, y: 4 })
  const [tool, setTool] = useState<'wall' | 'mud' | 'erase' | 'start' | 'goal'>('wall')
  const [algo, setAlgo] = useState<Algo>('bfs')
  const [search, setSearch] = useState<SearchState>(() => startSearch({ x: 1, y: 4 }))
  const [playing, setPlaying] = useState(false)
  const painting = useRef(false)

  const resetSearch = (nextStart = start) => {
    setSearch(startSearch(nextStart))
    setPlaying(false)
  }

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setSearch((prev) => {
        const next = stepSearch(prev, grid, goal, algo)
        if (next.done) setPlaying(false)
        return next
      })
    }, 40)
    return () => window.clearInterval(id)
  }, [playing, grid, start, goal, algo])

  const compare = useMemo(
    () => ({
      bfs: runAll(grid, start, goal, 'bfs'),
      dijkstra: runAll(grid, start, goal, 'dijkstra'),
      astar: runAll(grid, start, goal, 'astar'),
    }),
    [grid, start, goal],
  )

  useEffect(() => {
    if (solved || step !== 2) return
    const painted = grid.some((cell) => cell.wall || cell.mud)
    const dijkstraBeats = compare.dijkstra.found && compare.bfs.found && compare.dijkstra.cost < compare.bfs.cost
    const astarLean = compare.astar.found && compare.dijkstra.visited > 0 && compare.astar.visited < compare.dijkstra.visited / 2
    if (painted && (dijkstraBeats || astarLean)) onSolved()
  }, [compare, grid, onSolved, solved, step])

  const paint = (x: number, y: number) => {
    if (tool === 'start') {
      if (!grid[idx(x, y)]!.wall) {
        setStart({ x, y })
        resetSearch({ x, y })
      }
      return
    }
    if (tool === 'goal') {
      if (!grid[idx(x, y)]!.wall) {
        setGoal({ x, y })
        resetSearch()
      }
      return
    }
    if ((x === start.x && y === start.y) || (x === goal.x && y === goal.y)) return
    setGrid((prev) =>
      prev.map((cell, i) => {
        if (i !== idx(x, y)) return cell
        if (tool === 'wall') return { wall: true, mud: false }
        if (tool === 'mud') return { wall: false, mud: true }
        return { wall: false, mud: false }
      }),
    )
    resetSearch()
  }

  return (
    <div className="grid gap-3">
      <Stage className="stage-grid p-2">
        <div
          className="grid touch-none gap-1"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
          onPointerMove={(event) => {
            if (!painting.current || (tool !== 'wall' && tool !== 'mud' && tool !== 'erase')) return
            const target = (event.target as HTMLElement).closest('button')
            if (!target) return
            const index = Number(target.dataset.cell)
            if (Number.isNaN(index)) return
            paint(index % COLS, Math.floor(index / COLS))
          }}
          onPointerUp={() => {
            painting.current = false
          }}
          onPointerLeave={() => {
            painting.current = false
          }}
        >
          {grid.map((cell, i) => {
            const x = i % COLS
            const y = Math.floor(i / COLS)
            const onPath = search.path.includes(i)
            const visited = search.visited[i]
            const isStart = start.x === x && start.y === y
            const isGoal = goal.x === x && goal.y === y
            let bg = 'bg-[var(--chip)]'
            if (cell.wall) bg = 'bg-[var(--fg)]'
            else if (cell.mud) bg = 'bg-[color-mix(in_srgb,var(--accent-2)_45%,var(--chip))]'
            if (visited) bg = 'bg-[color-mix(in_srgb,var(--accent)_28%,var(--chip))]'
            if (onPath) bg = 'bg-[var(--accent)]'
            return (
              <button
                key={i}
                type="button"
                data-cell={i}
                className={`aspect-square rounded-md ${bg} ${isStart || isGoal ? 'ring-2 ring-[var(--accent-2)]' : ''}`}
                onPointerDown={(event) => {
                  event.preventDefault()
                  painting.current = true
                  paint(x, y)
                }}
                onPointerEnter={() => {
                  if (painting.current && (tool === 'wall' || tool === 'mud' || tool === 'erase')) paint(x, y)
                }}
              >
                {isStart ? 'S' : isGoal ? 'G' : ''}
              </button>
            )
          })}
        </div>
      </Stage>

      <div className="flex flex-wrap gap-2">
        {(['wall', 'mud', 'erase', 'start', 'goal'] as const).map((item) => (
          <Chip key={item} active={tool === item} onClick={() => setTool(item)}>
            {item}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
            {(['bfs', 'dijkstra', 'astar'] as const).map((item) => (
          <Chip
            key={item}
            active={algo === item}
            onClick={() => {
              setAlgo(item)
              resetSearch()
            }}
          >
            {item === 'astar' ? 'A*' : item === 'bfs' ? 'BFS' : 'Dijkstra'}
          </Chip>
        ))}
        <Button
          onClick={() => {
            setSearch((prev) => stepSearch(prev, grid, goal, algo))
          }}
        >
          Step
        </Button>
        <Button tone="warn" onClick={() => setPlaying((value) => !value)}>
          {playing ? 'Pause' : 'Animate'}
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="BFS cost / seen" value={`${compare.bfs.cost} / ${compare.bfs.visited}`} />
        <Stat label="Dijkstra" value={`${compare.dijkstra.cost} / ${compare.dijkstra.visited}`} />
        <Stat label="A*" value={`${compare.astar.cost} / ${compare.astar.visited}`} />
      </div>
    </div>
  )
}
