import { useEffect, useMemo, useState } from 'react'
import { Button, Chip, Slider, Stage, Stat } from '../components/ui'
import type { LessonPlayProps } from '../types'

type HashKind = 'length' | 'sum' | 'poly'
type Strategy = 'chain' | 'probe'

const PRESETS = ['cat', 'dog', 'emu', 'fox', 'bee', 'ant', 'owl', 'yak', 'cod', 'koi']

function hashKey(key: string, n: number, kind: HashKind): number {
  if (kind === 'length') return key.length % n
  if (kind === 'sum') {
    let sum = 0
    for (const ch of key) sum += ch.charCodeAt(0)
    return sum % n
  }
  let hash = 0
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return hash % n
}

type Slot = { key: string; home: number } | null

function buildTable(keys: string[], n: number, kind: HashKind, strategy: Strategy) {
  const chains: string[][] = Array.from({ length: n }, () => [])
  const slots: Slot[] = Array.from({ length: n }, () => null)
  let collisions = 0
  let maxChain = 0
  let maxProbe = 0
  const probeLens: number[] = Array.from({ length: n }, () => 0)

  for (const key of keys) {
    const home = hashKey(key, n, kind)
    if (strategy === 'chain') {
      if (chains[home]!.length > 0) collisions += 1
      chains[home]!.push(key)
      maxChain = Math.max(maxChain, chains[home]!.length)
    } else {
      let placed = false
      for (let i = 0; i < n; i += 1) {
        const idx = (home + i) % n
        if (!slots[idx]) {
          slots[idx] = { key, home }
          probeLens[idx] = i + 1
          if (i > 0) collisions += 1
          maxProbe = Math.max(maxProbe, i + 1)
          placed = true
          break
        }
      }
      if (!placed) collisions += 1
    }
  }

  let cluster = 0
  let run = 0
  const occupied = strategy === 'probe' ? slots.map((slot) => Boolean(slot)) : chains.map((c) => c.length > 0)
  for (let i = 0; i < n * 2; i += 1) {
    if (occupied[i % n]) {
      run += 1
      cluster = Math.max(cluster, Math.min(run, n))
    } else run = 0
  }

  return { chains, slots, collisions, maxChain, maxProbe, cluster, probeLens }
}

export default function HashTablesLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [n, setN] = useState(8)
  const [kind, setKind] = useState<HashKind>('poly')
  const [strategy, setStrategy] = useState<Strategy>('chain')
  const [keys, setKeys] = useState<string[]>(['cat', 'dog'])
  const [draft, setDraft] = useState('')


  const table = useMemo(() => buildTable(keys, n, kind, strategy), [keys, n, kind, strategy])
  const load = keys.length / n

  useEffect(() => {
    if (solved || step !== 2) return
    const zero = keys.length >= 6 && table.collisions === 0
    const clustered = strategy === 'probe' && table.cluster >= 4
    if (zero || clustered) onSolved()
  }, [keys.length, onSolved, solved, step, strategy, table.cluster, table.collisions])

  const addKey = (raw: string) => {
    const key = raw.trim().toLowerCase()
    if (!key || keys.includes(key) || keys.length >= n) return
    setKeys((prev) => [...prev, key])
    setDraft('')
  }

  return (
    <div className="grid gap-3">
      <Stage className="p-3">
        <div className="grid gap-2">
          {Array.from({ length: n }, (_, i) => {
            const clustered =
              strategy === 'probe' && table.slots[i] && table.cluster >= 3 && table.probeLens[i]! >= 1
            return (
              <div key={i} className="flex items-center gap-2">
                <div className="w-8 font-mono text-xs text-[var(--muted)]">{i}</div>
                <div
                  className={`flex min-h-11 flex-1 flex-wrap items-center gap-1 rounded-xl border px-2 py-1 ${
                    clustered ? 'border-[var(--warn)] bg-[color-mix(in_srgb,var(--warn)_12%,transparent)]' : 'border-[var(--line)]'
                  }`}
                >
                  {strategy === 'chain'
                    ? table.chains[i]!.map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setKeys((prev) => prev.filter((item) => item !== key))}
                          className="tap rounded-lg bg-[var(--accent)] px-2 py-1 font-mono text-xs text-[var(--bg)]"
                        >
                          {key}
                        </button>
                      ))
                    : table.slots[i]
                      ? (
                          <button
                            type="button"
                            onClick={() => setKeys((prev) => prev.filter((item) => item !== table.slots[i]!.key))}
                            className="tap rounded-lg bg-[var(--accent)] px-2 py-1 font-mono text-xs text-[var(--bg)]"
                          >
                            {table.slots[i]!.key}
                            {table.slots[i]!.home !== i ? ` ↩${table.slots[i]!.home}` : ''}
                          </button>
                        )
                      : (
                          <span className="text-xs text-[var(--muted)]">empty</span>
                        )}
                </div>
              </div>
            )
          })}
        </div>
      </Stage>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Load α" value={load.toFixed(2)} />
        <Stat label="Collisions" value={table.collisions} />
        <Stat label={strategy === 'chain' ? 'Max chain' : 'Max probe'} value={strategy === 'chain' ? table.maxChain : table.maxProbe} />
        <Stat label="Cluster" value={table.cluster} />
      </div>

      <div className="flex flex-wrap gap-2">
        <Chip active={kind === 'length'} onClick={() => setKind('length')}>
          length % n
        </Chip>
        <Chip active={kind === 'sum'} onClick={() => setKind('sum')}>
          char sum
        </Chip>
        <Chip active={kind === 'poly'} onClick={() => setKind('poly')}>
          rolling hash
        </Chip>
        <Chip active={strategy === 'chain'} onClick={() => setStrategy('chain')}>
          Chaining
        </Chip>
        <Chip active={strategy === 'probe'} onClick={() => setStrategy('probe')}>
          Linear probing
        </Chip>
      </div>

      <Slider
        label="Buckets"
        value={n}
        min={4}
        max={16}
        onChange={(next) => {
          setN(next)
          setKeys((prev) => prev.slice(0, next))
        }}
      />

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((key) => (
          <Chip key={key} active={keys.includes(key)} onClick={() => (keys.includes(key) ? setKeys((prev) => prev.filter((item) => item !== key)) : addKey(key))}>
            {key}
          </Chip>
        ))}
      </div>

      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          addKey(draft)
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="custom key"
          className="tap min-w-0 flex-1 rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3 text-[var(--fg)]"
        />
        <Button type="submit">Add</Button>
        <Button tone="ghost" onClick={() => setKeys([])}>
          Clear
        </Button>
      </form>
    </div>
  )
}
