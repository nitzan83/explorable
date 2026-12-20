import { useEffect, useMemo, useState } from 'react'
import { Chip, Stage } from '../components/ui'
import type { LessonPlayProps } from '../types'

type Gate = 'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR'

const GATES: Gate[] = ['AND', 'OR', 'XOR', 'NAND', 'NOR']

function evalGate(gate: Gate, a: boolean, b: boolean) {
  if (gate === 'AND') return a && b
  if (gate === 'OR') return a || b
  if (gate === 'XOR') return a !== b
  if (gate === 'NAND') return !(a && b)
  return !(a || b)
}

export default function LogicGatesLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [a, setA] = useState(false)
  const [b, setB] = useState(true)
  const [sumGate, setSumGate] = useState<Gate>('OR')
  const [carryGate, setCarryGate] = useState<Gate>('AND')


  const sum = evalGate(sumGate, a, b)
  const carry = evalGate(carryGate, a, b)

  const rows = useMemo(
    () =>
      [false, true].flatMap((aa) =>
        [false, true].map((bb) => ({
          a: aa,
          b: bb,
          sum: evalGate(sumGate, aa, bb),
          carry: evalGate(carryGate, aa, bb),
          ok: evalGate(sumGate, aa, bb) === (aa !== bb) && evalGate(carryGate, aa, bb) === (aa && bb),
        })),
      ),
    [sumGate, carryGate],
  )

  useEffect(() => {
    if (solved || step !== 2) return
    if (rows.every((row) => row.ok)) onSolved()
  }, [onSolved, rows, solved, step])

  return (
    <div className="grid gap-3">
      <Stage className="pcb-traces p-4">
        <div className="grid gap-4 sm:grid-cols-[auto_1fr_auto] sm:items-center">
          <div className="flex gap-2 sm:flex-col">
            <button
              type="button"
              onClick={() => setA((value) => !value)}
              className={`tap rounded-xl px-4 py-3 font-mono ${a ? 'bg-[var(--accent)] text-[var(--bg)]' : 'bg-[var(--chip)]'}`}
            >
              A = {a ? 1 : 0}
            </button>
            <button
              type="button"
              onClick={() => setB((value) => !value)}
              className={`tap rounded-xl px-4 py-3 font-mono ${b ? 'bg-[var(--accent)] text-[var(--bg)]' : 'bg-[var(--chip)]'}`}
            >
              B = {b ? 1 : 0}
            </button>
          </div>
          <div className="grid gap-3">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--chip)] p-3">
              <div className="text-xs text-[var(--muted)]">Sum gate</div>
              <div className="mt-1 font-display text-2xl">{sumGate}</div>
              <div className={`mt-2 h-2 rounded-full ${sum ? 'bg-[var(--accent-2)]' : 'bg-[var(--line)]'}`} />
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--chip)] p-3">
              <div className="text-xs text-[var(--muted)]">Carry gate</div>
              <div className="mt-1 font-display text-2xl">{carryGate}</div>
              <div className={`mt-2 h-2 rounded-full ${carry ? 'bg-[var(--accent-2)]' : 'bg-[var(--line)]'}`} />
            </div>
          </div>
          <div className="grid gap-2 font-mono">
            <div className={`rounded-xl px-3 py-2 ${sum ? 'bg-[var(--accent)] text-[var(--bg)]' : 'bg-[var(--chip)]'}`}>
              SUM {sum ? 1 : 0}
            </div>
            <div className={`rounded-xl px-3 py-2 ${carry ? 'bg-[var(--accent-2)] text-[var(--bg)]' : 'bg-[var(--chip)]'}`}>
              CARRY {carry ? 1 : 0}
            </div>
          </div>
        </div>
      </Stage>
      <div>
        <div className="mb-1 text-sm text-[var(--muted)]">Sum chip</div>
        <div className="flex flex-wrap gap-2">
          {GATES.map((gate) => (
            <Chip key={gate} active={sumGate === gate} onClick={() => setSumGate(gate)}>
              {gate}
            </Chip>
          ))}
        </div>
      </div>
      <div>
        <div className="mb-1 text-sm text-[var(--muted)]">Carry chip</div>
        <div className="flex flex-wrap gap-2">
          {GATES.map((gate) => (
            <Chip key={`c-${gate}`} active={carryGate === gate} onClick={() => setCarryGate(gate)}>
              {gate}
            </Chip>
          ))}
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[var(--line)]">
        <table className="w-full text-left text-sm">
          <thead className="bg-[var(--chip)] text-[var(--muted)]">
            <tr>
              <th className="px-3 py-2">A</th>
              <th className="px-3 py-2">B</th>
              <th className="px-3 py-2">Sum</th>
              <th className="px-3 py-2">Carry</th>
              <th className="px-3 py-2">Half-adder</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const active = row.a === a && row.b === b
              return (
                <tr key={`${row.a}${row.b}`} className={active ? 'bg-[color-mix(in_srgb,var(--accent)_18%,transparent)]' : ''}>
                  <td className="px-3 py-2 font-mono">{row.a ? 1 : 0}</td>
                  <td className="px-3 py-2 font-mono">{row.b ? 1 : 0}</td>
                  <td className="px-3 py-2 font-mono">{row.sum ? 1 : 0}</td>
                  <td className="px-3 py-2 font-mono">{row.carry ? 1 : 0}</td>
                  <td className="px-3 py-2">{row.ok ? 'pass' : 'fail'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
