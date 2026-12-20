import type { ButtonHTMLAttributes, ReactNode } from 'react'

export function Button({
  children,
  tone = 'accent',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: 'accent' | 'ghost' | 'good' | 'warn'
}) {
  const tones = {
    accent: 'bg-[var(--accent)] text-[var(--bg)]',
    ghost: 'bg-[var(--chip)] text-[var(--fg)] border border-[var(--line)]',
    good: 'bg-[var(--good)] text-white',
    warn: 'bg-[var(--accent-2)] text-[var(--bg)]',
  }
  return (
    <button
      type="button"
      className={`tap inline-flex items-center justify-center rounded-xl px-3 py-2 text-sm font-medium transition active:scale-[0.98] disabled:opacity-40 ${tones[tone]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Chip({
  active,
  children,
  onClick,
}: {
  active?: boolean
  children: ReactNode
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`tap rounded-full px-3 py-2 text-sm font-medium border ${
        active
          ? 'bg-[var(--accent)] text-[var(--bg)] border-transparent'
          : 'bg-[var(--chip)] text-[var(--fg)] border-[var(--line)]'
      }`}
    >
      {children}
    </button>
  )
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  display,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  display?: string
  onChange: (value: number) => void
}) {
  return (
    <label className="block min-w-0">
      <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
        <span className="text-[var(--muted)]">{label}</span>
        <span className="font-mono text-[var(--fg)]">{display ?? value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  )
}

export function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3 py-2">
      <div className="text-[11px] uppercase tracking-wide text-[var(--muted)]">{label}</div>
      <div className="font-mono text-base text-[var(--fg)]">{value}</div>
    </div>
  )
}

export function Stage({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--stage)] ${className}`}
      style={{ boxShadow: 'var(--shadow)' }}
    >
      {children}
    </div>
  )
}
