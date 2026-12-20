import { useEffect, useRef, useState } from 'react'
import { Button, Slider, Stage, Stat } from '../components/ui'
import { clamp } from '../lib/math'
import { useCanvas } from '../hooks/useCanvas'
import type { LessonPlayProps } from '../types'

export default function PidLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [kp, setKp] = useState(1.4)
  const [ki, setKi] = useState(0)
  const [kd, setKd] = useState(0.1)
  const [target, setTarget] = useState(62)
  const [wind, setWind] = useState(false)
  const sim = useRef({ y: 20, v: 0, integ: 0, prev: 0, t: 0, overshoot: 0, settledFor: 0, started: 0 })
  const trace = useRef<number[]>([])
  const kpRef = useRef(kp)
  const kiRef = useRef(ki)
  const kdRef = useRef(kd)
  const targetRef = useRef(target)
  const windRef = useRef(wind)
  const metrics = useRef({ error: 0, y: 20 })
  const [hud, setHud] = useState({ error: 0, y: 20 })
  useEffect(() => {
    kpRef.current = kp
    kiRef.current = ki
    kdRef.current = kd
    targetRef.current = target
    windRef.current = wind
  }, [kp, ki, kd, target, wind])

  const restart = () => {
    sim.current = { y: 20, v: 0, integ: 0, prev: 0, t: 0, overshoot: 0, settledFor: 0, started: 0 }
    trace.current = []
  }


  const canvasRef = useCanvas((ctx, { w, h }, _t, dt) => {
    const s = sim.current
    s.t += dt
    const err = targetRef.current - s.y
    s.integ = clamp(s.integ + err * dt, -40, 40)
    const deriv = (err - s.prev) / Math.max(dt, 1 / 120)
    s.prev = err
    const gust = windRef.current ? Math.sin(s.t * 3.1) * 18 : 0
    const u = kpRef.current * err + kiRef.current * s.integ + kdRef.current * deriv
    const acc = u - 18 + gust
    s.v += acc * dt
    s.v *= 0.995
    s.y = clamp(s.y + s.v * dt, 4, 96)
    if ((s.y - targetRef.current) * Math.sign(targetRef.current - 20) > 0) {
      s.overshoot = Math.max(s.overshoot, Math.abs(s.y - targetRef.current))
    }
    if (Math.abs(err) <= 3) s.settledFor += dt
    else s.settledFor = 0
    metrics.current = { error: err, y: s.y }
    trace.current.push(s.y)
    if (trace.current.length > 240) trace.current.shift()

    ctx.fillStyle = '#0b1220'
    ctx.fillRect(0, 0, w, h)
    const pad = 16
    const plotW = w * 0.62
    ctx.strokeStyle = '#1e2a44'
    ctx.strokeRect(pad, pad, plotW, h - pad * 2)
    ctx.strokeStyle = '#a78bfa'
    ctx.setLineDash([4, 4])
    const ty = pad + (1 - targetRef.current / 100) * (h - pad * 2)
    ctx.beginPath()
    ctx.moveTo(pad, ty)
    ctx.lineTo(pad + plotW, ty)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.strokeStyle = '#22d3ee'
    ctx.beginPath()
    trace.current.forEach((value, i) => {
      const x = pad + (i / 239) * plotW
      const y = pad + (1 - value / 100) * (h - pad * 2)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()

    const barX = plotW + 48
    ctx.fillStyle = '#111827'
    ctx.fillRect(barX, pad, 28, h - pad * 2)
    const droneY = pad + (1 - s.y / 100) * (h - pad * 2)
    ctx.fillStyle = '#22d3ee'
    ctx.fillRect(barX - 10, droneY - 6, 48, 12)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(barX - 16, ty - 2, 60, 4)
  })

  useEffect(() => {
    const id = window.setInterval(() => {
      const s = sim.current
      setHud({ error: metrics.current.error, y: metrics.current.y })
      if (solved || step !== 2 || s.t < 3) return
      if (s.settledFor > 0.45 && s.overshoot < 12 && Math.abs(metrics.current.error) <= 3) onSolved()
    }, 150)
    return () => window.clearInterval(id)
  }, [onSolved, solved, step])

  return (
    <div className="grid gap-3">
      <Stage className="h-[min(48vh,380px)] min-h-[230px]">
        <canvas
          ref={canvasRef}
          className="block h-full w-full touch-none"
          onPointerDown={(event) => {
            const canvas = canvasRef.current
            if (!canvas) return
            const rect = canvas.getBoundingClientRect()
            const y = event.clientY - rect.top
            setTarget(clamp(100 - (y / rect.height) * 100, 12, 90))
            sim.current.started = sim.current.t
            sim.current.overshoot = 0
            sim.current.settledFor = 0
          }}
        />
      </Stage>
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Altitude" value={hud.y.toFixed(1)} />
        <Stat label="Target" value={target.toFixed(0)} />
        <Stat label="Error" value={hud.error.toFixed(1)} />
      </div>
      <Slider label="Kp" value={kp} min={0} max={6} step={0.05} display={kp.toFixed(2)} onChange={setKp} />
      <Slider label="Ki" value={ki} min={0} max={3} step={0.05} display={ki.toFixed(2)} onChange={setKi} />
      <Slider label="Kd" value={kd} min={0} max={3} step={0.05} display={kd.toFixed(2)} onChange={setKd} />
      <div className="flex flex-wrap gap-2">
        <Button tone={wind ? 'warn' : 'ghost'} onClick={() => setWind((value) => !value)}>
          {wind ? 'Wind on' : 'Wind off'}
        </Button>
        <Button tone="ghost" onClick={restart}>
          Restart sim
        </Button>
      </div>
      <p className="text-sm text-[var(--muted)]">Tap the canvas to move the gold setpoint.</p>
    </div>
  )
}
