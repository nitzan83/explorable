import { useEffect, useRef, useState } from 'react'
import { Slider, Stage, Stat } from '../components/ui'
import { canvasPoint, useCanvas } from '../hooks/useCanvas'
import type { LessonPlayProps } from '../types'

export default function PendulumLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [damping, setDamping] = useState(0.08)
  const [gravity, setGravity] = useState(9.8)
  const state = useRef({ theta: 0.9, omega: 0, dragging: false })
  const trail = useRef<{ th: number; om: number }[]>([])
  const rotated = useRef(false)
  const [hud, setHud] = useState({ theta: 0.9, omega: 0 })
  const dampRef = useRef(damping)
  const gravRef = useRef(gravity)
  useEffect(() => {
    dampRef.current = damping
    gravRef.current = gravity
  }, [damping, gravity])


  const canvasRef = useCanvas((ctx, { w, h }, _t, dt) => {
    const s = state.current
    if (!s.dragging) {
      const L = 1
      const acc = -(gravRef.current / L) * Math.sin(s.theta) - dampRef.current * s.omega
      s.omega += acc * dt
      s.theta += s.omega * dt
      if (Math.abs(s.theta) > Math.PI) rotated.current = true
    }
    trail.current.push({ th: s.theta, om: s.omega })
    if (trail.current.length > 500) trail.current.shift()

    ctx.fillStyle = '#fffdf6'
    ctx.fillRect(0, 0, w, h)
    const leftW = w * 0.52
    const pivotX = leftW * 0.5
    const pivotY = 28
    const len = Math.min(leftW, h) * 0.38
    const bobX = pivotX + Math.sin(s.theta) * len
    const bobY = pivotY + Math.cos(s.theta) * len
    ctx.strokeStyle = '#1f2933'
    ctx.beginPath()
    ctx.moveTo(pivotX, pivotY)
    ctx.lineTo(bobX, bobY)
    ctx.stroke()
    ctx.fillStyle = '#1d4ed8'
    ctx.beginPath()
    ctx.arc(bobX, bobY, 14, 0, Math.PI * 2)
    ctx.fill()

    const ox = leftW + (w - leftW) * 0.5
    const oy = h * 0.52
    ctx.strokeStyle = '#d7d0be'
    ctx.beginPath()
    ctx.moveTo(leftW + 8, oy)
    ctx.lineTo(w - 8, oy)
    ctx.moveTo(ox, 12)
    ctx.lineTo(ox, h - 12)
    ctx.stroke()
    ctx.strokeStyle = '#b91c1c'
    ctx.beginPath()
    trail.current.forEach((p, i) => {
      const x = ox + Math.sin(p.th) * 46
      const y = oy - p.om * 10
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()
    ctx.fillStyle = '#1d4ed8'
    ctx.beginPath()
    ctx.arc(ox + Math.sin(s.theta) * 46, oy - s.omega * 10, 4, 0, Math.PI * 2)
    ctx.fill()
  })

  useEffect(() => {
    const id = window.setInterval(() => {
      setHud({ theta: state.current.theta, omega: state.current.omega })
      if (!solved && step === 2 && rotated.current) onSolved()
    }, 150)
    return () => window.clearInterval(id)
  }, [onSolved, solved, step])

  return (
    <div className="grid gap-3">
      <Stage className="paper-rules h-[min(52vh,420px)] min-h-[250px]">
        <canvas
          ref={canvasRef}
          className="block h-full w-full touch-none"
          onPointerDown={(event) => {
            const canvas = canvasRef.current
            if (!canvas) return
            canvas.setPointerCapture(event.pointerId)
            state.current.dragging = true
            state.current.omega = 0
          }}
          onPointerMove={(event) => {
            const canvas = canvasRef.current
            if (!canvas || !state.current.dragging) return
            const p = canvasPoint(event, canvas)
            const leftW = canvas.clientWidth * 0.52
            const pivotX = leftW * 0.5
            const pivotY = 28
            state.current.theta = Math.atan2(p.x - pivotX, p.y - pivotY)
          }}
          onPointerUp={() => {
            state.current.dragging = false
          }}
        />
      </Stage>
      <div className="grid grid-cols-2 gap-2">
        <Stat label="θ" value={hud.theta.toFixed(2)} />
        <Stat label="ω" value={hud.omega.toFixed(2)} />
      </div>
      <Slider label="Damping" value={damping} min={0} max={1.2} step={0.01} display={damping.toFixed(2)} onChange={setDamping} />
      <Slider label="Gravity" value={gravity} min={2} max={18} step={0.1} display={gravity.toFixed(1)} onChange={setGravity} />
      <p className="text-sm text-[var(--muted)]">Drag the blue bob, then release. Phase portrait is on the right.</p>
    </div>
  )
}
