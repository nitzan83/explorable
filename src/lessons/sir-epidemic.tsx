import { useEffect, useRef, useState } from 'react'
import { Button, Slider, Stage, Stat } from '../components/ui'
import { useCanvas } from '../hooks/useCanvas'
import type { LessonPlayProps } from '../types'

type Kind = 'S' | 'I' | 'R'
type Particle = { x: number; y: number; vx: number; vy: number; kind: Kind; timer: number }

const N = 160

function spawn(vax: number): Particle[] {
  return Array.from({ length: N }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.18,
    vy: (Math.random() - 0.5) * 0.18,
    kind: i === 0 ? 'I' : Math.random() < vax / 100 ? 'R' : 'S',
    timer: 0,
  }))
}

export default function SirLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [beta, setBeta] = useState(0.55)
  const [gamma, setGamma] = useState(0.35)
  const [vax, setVax] = useState(10)
  const particles = useRef<Particle[]>(spawn(10))
  const history = useRef<{ s: number; i: number; r: number }[]>([])
  const peak = useRef(1)
  const betaRef = useRef(beta)
  const gammaRef = useRef(gamma)
  const vaxRef = useRef(vax)
  useEffect(() => {
    betaRef.current = beta
    gammaRef.current = gamma
    vaxRef.current = vax
  }, [beta, gamma, vax])

  const restart = (vacc = vaxRef.current) => {
    particles.current = spawn(vacc)
    history.current = []
    peak.current = 1
  }


  const canvasRef = useCanvas((ctx, { w, h }, _t, dt) => {
    const dishH = h * 0.62
    const list = particles.current
    for (const p of list) {
      p.x += p.vx * dt
      p.y += p.vy * dt
      if (p.x < 0.04 || p.x > 0.96) p.vx *= -1
      if (p.y < 0.04 || p.y > 0.96) p.vy *= -1
      p.x = Math.min(0.96, Math.max(0.04, p.x))
      p.y = Math.min(0.96, Math.max(0.04, p.y))
      if (p.kind === 'I') {
        p.timer += dt
        if (p.timer > 1 / Math.max(0.08, gammaRef.current)) p.kind = 'R'
      }
    }
    for (const a of list) {
      if (a.kind !== 'I') continue
      for (const b of list) {
        if (b.kind !== 'S') continue
        const d = Math.hypot(a.x - b.x, a.y - b.y)
        if (d < 0.055 && Math.random() < betaRef.current * dt * 8) {
          b.kind = 'I'
          b.timer = 0
        }
      }
    }

    const s = list.filter((p) => p.kind === 'S').length
    const inf = list.filter((p) => p.kind === 'I').length
    const r = list.filter((p) => p.kind === 'R').length
    peak.current = Math.max(peak.current, inf)
    history.current.push({ s, i: inf, r })
    if (history.current.length > 220) history.current.shift()

    ctx.fillStyle = '#f7fbf8'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#e7f3ee'
    ctx.beginPath()
    ctx.ellipse(w / 2, dishH / 2, w * 0.46, dishH * 0.46, 0, 0, Math.PI * 2)
    ctx.fill()
    for (const p of list) {
      ctx.fillStyle = p.kind === 'S' ? '#7dd3c7' : p.kind === 'I' ? '#be123c' : '#0f766e'
      ctx.beginPath()
      ctx.arc(p.x * w, p.y * dishH, 4, 0, Math.PI * 2)
      ctx.fill()
    }

    const top = dishH + 8
    const plotH = h - top - 8
    history.current.forEach((point, i) => {
      const x = 8 + (i / 220) * (w - 16)
      const total = point.s + point.i + point.r
      const hs = (point.s / total) * plotH
      const hi = (point.i / total) * plotH
      const hr = (point.r / total) * plotH
      ctx.fillStyle = '#7dd3c7'
      ctx.fillRect(x, top + plotH - hs, 2, hs)
      ctx.fillStyle = '#be123c'
      ctx.fillRect(x, top + plotH - hs - hi, 2, hi)
      ctx.fillStyle = '#0f766e'
      ctx.fillRect(x, top, 2, hr)
    })
  })

  const [counts, setCounts] = useState({ s: 0, i: 1, r: 0 })

  useEffect(() => {
    const id = window.setInterval(() => {
      const s = particles.current.filter((p) => p.kind === 'S').length
      const infected = particles.current.filter((p) => p.kind === 'I').length
      const recovered = particles.current.filter((p) => p.kind === 'R').length
      setCounts({ s, i: infected, r: recovered })
      if (!solved && step === 2 && vax >= 55 && peak.current < 18 && infected <= 2 && recovered > 40) onSolved()
    }, 250)
    return () => window.clearInterval(id)
  }, [onSolved, solved, step, vax])

  return (
    <div className="grid gap-3">
      <Stage className="h-[min(52vh,430px)] min-h-[260px]">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </Stage>
      <div className="grid grid-cols-3 gap-2">
        <Stat label="S" value={counts.s} />
        <Stat label="I" value={counts.i} />
        <Stat label="R" value={counts.r} />
      </div>
      <Slider label="Transmission" value={beta} min={0.1} max={1} step={0.01} display={beta.toFixed(2)} onChange={setBeta} />
      <Slider label="Recovery" value={gamma} min={0.1} max={0.9} step={0.01} display={gamma.toFixed(2)} onChange={setGamma} />
      <Slider
        label="Vaccination"
        value={vax}
        min={0}
        max={90}
        display={`${vax}%`}
        onChange={(value) => {
          setVax(value)
          const target = Math.round((value / 100) * N)
          const recovered = particles.current.filter((p) => p.kind === 'R').length
          let need = Math.max(0, target - recovered)
          particles.current = particles.current.map((p) => {
            if (need > 0 && p.kind === 'S') {
              need -= 1
              return { ...p, kind: 'R' as const }
            }
            return p
          })
        }}
      />
      <Button
        onClick={() => {
          restart(vax)
        }}
      >
        Restart outbreak
      </Button>
      {step === 2 ? (
        <p className="text-sm text-[var(--muted)]">Raise vaccination, restart, and keep the infected peak small.</p>
      ) : null}
    </div>
  )
}
