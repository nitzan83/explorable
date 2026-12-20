import { useEffect, useState } from 'react'
import { Button, Stage, Stat } from '../components/ui'
import { shuffle } from '../lib/math'
import type { LessonPlayProps } from '../types'

type Phase = 'pick' | 'reveal' | 'decide' | 'done'

function deal() {
  const doors = shuffle([true, false, false])
  return doors
}

export default function MontyHallLesson({ step, solved, onSolved }: LessonPlayProps) {
  const [doors, setDoors] = useState<boolean[]>(() => deal())
  const [phase, setPhase] = useState<Phase>('pick')
  const [pick, setPick] = useState<number | null>(null)
  const [host, setHost] = useState<number | null>(null)
  const [opened, setOpened] = useState<number | null>(null)
  const [rounds, setRounds] = useState(0)
  const [stayWins, setStayWins] = useState(0)
  const [switchWins, setSwitchWins] = useState(0)
  const [stayN, setStayN] = useState(0)
  const [switchN, setSwitchN] = useState(0)
  const [message, setMessage] = useState('Tap a door.')

  const resetGame = () => {
    setDoors(deal())
    setPhase('pick')
    setPick(null)
    setHost(null)
    setOpened(null)
    setMessage('Tap a door.')
  }


  const choose = (index: number) => {
    if (phase !== 'pick') return
    const hostDoor = [0, 1, 2].find((door) => door !== index && !doors[door]) ?? 0
    setPick(index)
    setHost(hostDoor)
    setPhase('decide')
    setMessage('Host opens a goat. Stay or switch?')
  }

  const finish = (switched: boolean) => {
    if (pick === null || host === null) return
    const final = switched ? [0, 1, 2].find((door) => door !== pick && door !== host)! : pick
    const win = doors[final]!
    setOpened(final)
    setPhase('done')
    setRounds((value) => value + 1)
    setMessage(win ? 'Car! You won that round.' : 'Goat. Not this time.')
  }

  const simulate = (n: number, mode: 'stay' | 'switch' | 'both') => {
    let stay = 0
    let sw = 0
    for (let i = 0; i < n; i += 1) {
      const car = Math.floor(Math.random() * 3)
      const first = Math.floor(Math.random() * 3)
      if (first === car) stay += 1
      else sw += 1
    }
    if (mode !== 'switch') {
      setStayWins((value) => value + stay)
      setStayN((value) => value + n)
    }
    if (mode !== 'stay') {
      setSwitchWins((value) => value + sw)
      setSwitchN((value) => value + n)
    }
  }

  useEffect(() => {
    if (solved || step !== 2) return
    if (rounds >= 3 && Math.max(stayN, switchN) >= 500) onSolved()
  }, [onSolved, rounds, solved, stayN, step, switchN])

  const stayRate = stayN ? stayWins / stayN : 0
  const switchRate = switchN ? switchWins / switchN : 0

  return (
    <div className="grid gap-3">
      <Stage className="p-4">
        <div className="grid grid-cols-3 gap-2">
          {doors.map((car, index) => {
            const show = phase === 'done' || host === index
            return (
              <button
                key={index}
                type="button"
                onClick={() => choose(index)}
                className={`tap min-h-32 rounded-2xl border-4 text-lg font-semibold ${
                  pick === index ? 'border-[var(--accent)]' : 'border-[var(--line)]'
                } bg-[var(--chip)]`}
              >
                <div>Door {index + 1}</div>
                <div className="mt-2 text-3xl">{show ? (car ? '🚗' : '🐐') : '❔'}</div>
                {opened === index ? <div className="text-xs">your final pick</div> : null}
              </button>
            )
          })}
        </div>
        <p className="mt-3 text-center text-sm">{message}</p>
        {phase === 'decide' ? (
          <div className="mt-3 flex justify-center gap-2">
            <Button onClick={() => finish(false)}>Stay</Button>
            <Button tone="warn" onClick={() => finish(true)}>
              Switch
            </Button>
          </div>
        ) : null}
        {phase === 'done' ? (
          <div className="mt-3 flex justify-center">
            <Button onClick={resetGame}>Play again</Button>
          </div>
        ) : null}
      </Stage>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Live rounds" value={rounds} />
        <Stat label="Stay win %" value={`${(stayRate * 100).toFixed(1)}%`} />
        <Stat label="Switch win %" value={`${(switchRate * 100).toFixed(1)}%`} />
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-[var(--line)]">
        <div className="h-full bg-[var(--accent)]" style={{ width: `${stayRate * 100}%` }} />
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-[var(--line)]">
        <div className="h-full bg-[var(--accent-2)]" style={{ width: `${switchRate * 100}%` }} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => simulate(100, 'stay')}>+100 Stay</Button>
        <Button onClick={() => simulate(100, 'switch')}>+100 Switch</Button>
        <Button tone="warn" onClick={() => simulate(1000, 'both')}>
          +1000
        </Button>
      </div>
    </div>
  )
}
