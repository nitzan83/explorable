import { useEffect, useMemo, useRef, useState } from 'react'
import { Slider, Stage, Stat } from '../components/ui'
import { useCanvas } from '../hooks/useCanvas'
import type { LessonPlayProps } from '../types'

type Customer = { id: number; lane: number; x: number; state: 'queue' | 'serve' | 'leave'; wait: number }

function erlangC(c: number, a: number) {
  if (a >= c) return 1
  let sum = 0
  let fact = 1
  for (let k = 0; k < c; k += 1) {
    if (k > 0) fact *= k
    sum += a ** k / fact
  }
  const last = a ** c / (fact * c) * (c / (c - a))
  return last / (sum + last)
}

function meanWait(lambda: number, mu: number, c: number) {
  const a = lambda / mu
  const rho = a / c
  if (rho >= 0.999) return 12
  const pWait = erlangC(c, a)
  return pWait / (c * mu - lambda)
}

export default function QueueLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [lambda, setLambda] = useState(1.4)
  const [mu, setMu] = useState(0.8)
  const [servers, setServers] = useState(2)
  const customers = useRef<Customer[]>([])
  const nextId = useRef(1)
  const spawnAcc = useRef(0)
  const waits = useRef<number[]>([])
  const lambdaRef = useRef(lambda)
  const muRef = useRef(mu)
  const serversRef = useRef(servers)
  useEffect(() => {
    lambdaRef.current = lambda
    muRef.current = mu
    serversRef.current = servers
  }, [lambda, mu, servers])


  const rho = lambda / (servers * mu)
  const wait = meanWait(lambda, mu, servers)
  const threshold = 1.1

  const curve = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => {
      const r = 0.4 + i * 0.03
      const lam = r * servers * mu
      return { r, w: meanWait(lam, mu, servers) }
    })
  }, [mu, servers])

  const canvasRef = useCanvas((ctx, { w, h }, _t, dt) => {
    spawnAcc.current += dt * lambdaRef.current
    while (spawnAcc.current >= 1) {
      spawnAcc.current -= 1
      const lane = Math.floor(Math.random() * serversRef.current)
      customers.current.push({ id: nextId.current, lane, x: 8, state: 'queue', wait: 0 })
      nextId.current += 1
    }

    const lanes = serversRef.current
    for (let lane = 0; lane < lanes; lane += 1) {
      const inLane = customers.current.filter((c) => c.lane === lane && c.state !== 'leave')
      const serving = inLane.find((c) => c.state === 'serve')
      if (!serving) {
        const next = inLane.find((c) => c.state === 'queue')
        if (next) {
          next.state = 'serve'
          waits.current.push(next.wait)
          if (waits.current.length > 80) waits.current.shift()
        }
      }
    }

    customers.current.forEach((customer) => {
      if (customer.state === 'queue') {
        customer.wait += dt
        customer.x += 28 * dt
      } else if (customer.state === 'serve') {
        customer.x = w * 0.72
        customer.wait += dt
        if (customer.wait > 1 / muRef.current && Math.random() < dt * muRef.current * 1.4) customer.state = 'leave'
      } else {
        customer.x += 80 * dt
      }
    })
    customers.current = customers.current.filter((customer) => customer.x < w + 20).slice(-60)

    ctx.fillStyle = '#f7fbf8'
    ctx.fillRect(0, 0, w, h)
    for (let lane = 0; lane < lanes; lane += 1) {
      const y = 28 + lane * ((h - 40) / lanes)
      ctx.fillStyle = '#d7ebe3'
      ctx.fillRect(12, y, w - 24, 18)
      ctx.fillStyle = '#0f766e'
      ctx.fillRect(w * 0.72, y - 8, 36, 34)
      customers.current
        .filter((customer) => customer.lane === lane)
        .forEach((customer) => {
          ctx.fillStyle = customer.state === 'serve' ? '#0f766e' : '#7c3aed'
          ctx.beginPath()
          ctx.arc(customer.x, y + 9, 7, 0, Math.PI * 2)
          ctx.fill()
        })
    }
  })

  useEffect(() => {
    if (solved || step !== 2) return
    if (rho >= 0.75 && wait < threshold) onSolved()
  }, [onSolved, rho, solved, step, wait])

  const [avgObserved, setAvgObserved] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => {
      setAvgObserved(waits.current.length ? waits.current.reduce((s, v) => s + v, 0) / waits.current.length : 0)
    }, 300)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className="grid gap-3">
      <Stage className="h-[min(42vh,320px)] min-h-[200px]">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </Stage>
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Utilization ρ" value={rho.toFixed(2)} />
        <Stat label="Theory wait" value={`${wait.toFixed(2)}s`} />
        <Stat label="Seen wait" value={`${avgObserved.toFixed(2)}s`} />
      </div>
      <Stage className="p-3">
        <div className="text-xs text-[var(--muted)]">Wait vs utilization</div>
        <div className="mt-2 flex h-24 items-end gap-1">
          {curve.map((point) => (
            <div
              key={point.r}
              className={`flex-1 rounded-t ${Math.abs(point.r - rho) < 0.03 ? 'bg-[var(--accent-2)]' : 'bg-[var(--accent)]'}`}
              style={{ height: `${Math.min(100, point.w * 18)}%` }}
            />
          ))}
        </div>
      </Stage>
      <Slider label="Arrival λ" value={lambda} min={0.3} max={3.2} step={0.05} display={lambda.toFixed(2)} onChange={setLambda} />
      <Slider label="Service μ" value={mu} min={0.3} max={2} step={0.05} display={mu.toFixed(2)} onChange={setMu} />
      <Slider label="Servers c" value={servers} min={1} max={4} onChange={setServers} />
      {step === 2 ? <p className="text-sm">Keep ρ ≥ 0.75 and theory wait under {threshold}s.</p> : null}
    </div>
  )
}
