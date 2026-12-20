import { useEffect, useRef, useState } from 'react'
import { Button, Chip, Slider, Stage } from '../components/ui'
import { useCanvas } from '../hooks/useCanvas'
import type { LessonPlayProps } from '../types'

const PRESETS: Record<string, number[]> = {
  Square: [1, 0, 1 / 3, 0, 1 / 5],
  Sawtooth: [1, 1 / 2, 1 / 3, 1 / 4, 1 / 5],
  Triangle: [1, 0, -1 / 9, 0, 1 / 25],
  Pulse: [0.6, 0.6, 0.6, 0.6, 0.6],
}

export default function FourierLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [amps, setAmps] = useState([1, 0.2, 0.1, 0, 0])
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const timeRef = useRef(0)
  const trailRef = useRef<number[]>([])
  const ampsRef = useRef(amps)
  const playingRef = useRef(playing)
  const speedRef = useRef(speed)
  useEffect(() => {
    ampsRef.current = amps
    playingRef.current = playing
    speedRef.current = speed
  }, [amps, playing, speed])


  useEffect(() => {
    if (solved || step !== 2) return
    const evenQuiet = Math.abs(amps[1]!) < 0.08 && Math.abs(amps[3]!) < 0.08
    const odd = [amps[0]!, amps[2]!, amps[4]!]
    const oddOn = odd.every((value) => value > 0.12)
    const decreasing = amps[0]! > amps[2]! && amps[2]! > amps[4]!
    if (evenQuiet && oddOn && decreasing) onSolved()
  }, [amps, onSolved, solved, step])

  const canvasRef = useCanvas((ctx, { w, h }, _t, dt) => {
    if (playingRef.current) timeRef.current += dt * speedRef.current
    const t = timeRef.current
    ctx.fillStyle = '#070b18'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 40; i += 1) {
      ctx.fillStyle = `rgba(255,255,255,${0.15 + (i % 5) * 0.05})`
      ctx.fillRect((i * 97) % w, (i * 53) % h, 1.4, 1.4)
    }

    const cx = Math.min(w * 0.32, 150)
    const cy = h * 0.52
    let x = cx
    let y = cy
    const scale = Math.min(w, h) * 0.16
    ampsRef.current.forEach((amp, i) => {
      const k = i + 1
      const radius = amp * scale
      const angle = k * t
      ctx.strokeStyle = `hsla(${190 + i * 28}, 90%, 70%, 0.7)`
      ctx.beginPath()
      ctx.arc(x, y, Math.abs(radius), 0, Math.PI * 2)
      ctx.stroke()
      const nx = x + radius * Math.cos(angle)
      const ny = y + radius * Math.sin(angle)
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(nx, ny)
      ctx.stroke()
      x = nx
      y = ny
    })

    trailRef.current.unshift(y)
    if (trailRef.current.length > w) trailRef.current.pop()
    const waveX = Math.min(w * 0.48, cx + 90)
    ctx.strokeStyle = 'rgba(125,211,252,0.35)'
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(waveX, y)
    ctx.stroke()
    ctx.strokeStyle = '#fbbf24'
    ctx.lineWidth = 2
    ctx.beginPath()
    trailRef.current.forEach((yy, i) => {
      const px = waveX + i
      if (i === 0) ctx.moveTo(px, yy)
      else ctx.lineTo(px, yy)
    })
    ctx.stroke()
    ctx.lineWidth = 1
    ctx.fillStyle = '#f472b6'
    ctx.beginPath()
    ctx.arc(x, y, 4, 0, Math.PI * 2)
    ctx.fill()
  })

  return (
    <div className="grid gap-3">
      <Stage className="h-[min(52vh,420px)] min-h-[240px]">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </Stage>
      <div className="flex flex-wrap gap-2">
        {Object.keys(PRESETS).map((name) => (
          <Chip
            key={name}
            onClick={() => {
              setAmps(PRESETS[name]!)
              trailRef.current = []
            }}
          >
            {name}
          </Chip>
        ))}
        <Button tone="ghost" onClick={() => setPlaying((value) => !value)}>
          {playing ? 'Pause' : 'Play'}
        </Button>
      </div>
      <Slider label="Speed" value={speed} min={0.2} max={2.4} step={0.1} display={speed.toFixed(1)} onChange={setSpeed} />
      {amps.map((amp, i) => (
        <Slider
          key={i}
          label={`Harmonic ${i + 1}`}
          value={amp}
          min={-1}
          max={1}
          step={0.01}
          display={amp.toFixed(2)}
          onChange={(value) =>
            setAmps((prev) => {
              const next = [...prev]
              next[i] = value
              return next
            })
          }
        />
      ))}
    </div>
  )
}
