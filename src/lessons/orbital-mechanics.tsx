import { useEffect, useRef, useState } from 'react'
import { Button, Slider, Stage, Stat } from '../components/ui'
import { useCanvas } from '../hooks/useCanvas'
import type { LessonPlayProps } from '../types'

type Body = { x: number; y: number; vx: number; vy: number; trail: { x: number; y: number }[]; alive: boolean; escaped: boolean }

const GM = 640000
const PLANET_R = 46

export default function OrbitLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [speed, setSpeed] = useState(78)
  const [angle, setAngle] = useState(0)
  const bodies = useRef<Body[]>([])
  const wrap = useRef(0)
  const lastTheta = useRef<number | null>(null)
  const orbitOk = useRef(false)
  const speedRef = useRef(speed)
  const angleRef = useRef(angle)
  useEffect(() => {
    speedRef.current = speed
    angleRef.current = angle
  }, [speed, angle])


  const fire = () => {
    const rad = (angleRef.current * Math.PI) / 180
    const x = 0
    const y = -(PLANET_R + 18)
    bodies.current.push({
      x,
      y,
      vx: Math.cos(rad) * speedRef.current,
      vy: -Math.sin(rad) * speedRef.current,
      trail: [{ x, y }],
      alive: true,
      escaped: false,
    })
    wrap.current = 0
    lastTheta.current = Math.atan2(y, x)
    orbitOk.current = false
  }

  const canvasRef = useCanvas((ctx, { w, h }, _t, dt) => {
    ctx.fillStyle = '#070b18'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 50; i += 1) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)'
      ctx.fillRect((i * 73) % w, (i * 41) % h, 1.5, 1.5)
    }
    const cx = w / 2
    const cy = h / 2 + 8
    ctx.fillStyle = '#1d4ed8'
    ctx.beginPath()
    ctx.arc(cx, cy, PLANET_R, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#93c5fd'
    ctx.beginPath()
    ctx.arc(cx - 10, cy - 8, 10, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(cx - 4, cy - PLANET_R - 16, 8, 16)

    const steps = 3
    const hdt = dt / steps
    for (const body of bodies.current) {
      if (!body.alive) continue
      for (let s = 0; s < steps; s += 1) {
        const r2 = body.x * body.x + body.y * body.y
        const r = Math.sqrt(r2)
        if (r < PLANET_R) {
          body.alive = false
          break
        }
        if (r > Math.max(w, h) * 0.7) {
          body.escaped = true
          body.alive = false
          break
        }
        const acc = GM / r2
        body.vx -= (acc * body.x) / r * hdt
        body.vy -= (acc * body.y) / r * hdt
        body.x += body.vx * hdt
        body.y += body.vy * hdt
      }
      body.trail.push({ x: body.x, y: body.y })
      if (body.trail.length > 420) body.trail.shift()

      if (body.alive) {
        const theta = Math.atan2(body.y, body.x)
        if (lastTheta.current !== null) {
          let d = theta - lastTheta.current
          if (d > Math.PI) d -= Math.PI * 2
          if (d < -Math.PI) d += Math.PI * 2
          wrap.current += d
          if (Math.abs(wrap.current) > Math.PI * 2) orbitOk.current = true
        }
        lastTheta.current = theta
      }
    }

    bodies.current.forEach((body, i) => {
      ctx.strokeStyle = `hsla(${190 + i * 35}, 90%, 70%, 0.9)`
      ctx.beginPath()
      body.trail.forEach((p, idx) => {
        const x = cx + p.x
        const y = cy + p.y
        if (idx === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.stroke()
      ctx.fillStyle = body.alive ? '#fde68a' : '#fb7185'
      ctx.beginPath()
      ctx.arc(cx + body.x, cy + body.y, 4, 0, Math.PI * 2)
      ctx.fill()
    })
  })

  const [hud, setHud] = useState({ ke: 0, pe: 0 })

  useEffect(() => {
    const id = window.setInterval(() => {
      const live = bodies.current[bodies.current.length - 1]
      const r = live ? Math.hypot(live.x, live.y) : PLANET_R + 18
      const v = live ? Math.hypot(live.vx, live.vy) : speed
      setHud({ ke: 0.5 * v * v, pe: -GM / Math.max(r, 1) })
      if (!solved && step === 2 && orbitOk.current) onSolved()
    }, 200)
    return () => window.clearInterval(id)
  }, [onSolved, solved, speed, step])

  const vCirc = Math.sqrt(GM / (PLANET_R + 18))
  const vEsc = Math.sqrt((2 * GM) / (PLANET_R + 18))

  return (
    <div className="grid gap-3">
      <Stage className="h-[min(52vh,420px)] min-h-[250px]">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </Stage>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="v circ" value={vCirc.toFixed(0)} />
        <Stat label="v esc" value={vEsc.toFixed(0)} />
        <Stat label="KE" value={hud.ke.toFixed(0)} />
        <Stat label="PE" value={hud.pe.toFixed(0)} />
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-[var(--line)]">
        <div className="h-full bg-[var(--accent)]" style={{ width: `${Math.min(100, (hud.ke / Math.max(1, hud.ke - hud.pe)) * 100)}%` }} />
      </div>
      <Slider label="Launch speed" value={speed} min={40} max={180} display={`${speed}`} onChange={setSpeed} />
      <Slider label="Angle" value={angle} min={-50} max={50} display={`${angle}°`} onChange={setAngle} />
      <div className="flex flex-wrap gap-2">
        <Button onClick={fire}>Fire</Button>
        <Button
          tone="ghost"
          onClick={() => {
            bodies.current = []
            orbitOk.current = false
          }}
        >
          Clear trails
        </Button>
      </div>
    </div>
  )
}
