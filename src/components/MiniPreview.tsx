import type { ReactNode } from 'react'
import type { StyleId } from '../types'

const STYLE_BG: Record<StyleId, string> = {
  telemetry: '#0b1220',
  blueprint: '#f4efe4',
  ceramic: '#f7f1e8',
  observatory: '#050814',
  pcb: '#0a1f14',
  risograph: '#f6f1e7',
  paper: '#f8f6ef',
  gameshow: '#1b1140',
  petri: '#eef6f2',
}

function Frame({ style, children }: { style: StyleId; children: ReactNode }) {
  return (
    <svg viewBox="0 0 160 96" className="h-full w-full" aria-hidden="true">
      <rect width="160" height="96" rx="12" fill={STYLE_BG[style]} />
      {children}
    </svg>
  )
}

export function MiniPreview({ slug, style }: { slug: string; style: StyleId }) {
  switch (slug) {
    case 'hash-tables':
      return (
        <Frame style={style}>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x="12" y={14 + i * 18} width="28" height="14" rx="3" fill="#122033" stroke="#22d3ee" />
              <rect x="46" y={14 + i * 18} width="40" height="14" rx="3" fill={i === 1 ? '#7c3aed' : '#164e63'} />
              {i === 1 ? <rect x="90" y={14 + i * 18} width="40" height="14" rx="3" fill="#a78bfa" /> : null}
            </g>
          ))}
        </Frame>
      )
    case 'pathfinding':
      return (
        <Frame style={style}>
          {Array.from({ length: 24 }, (_, i) => {
            const x = 16 + (i % 8) * 16
            const y = 16 + Math.floor(i / 8) * 22
            const wall = i === 10 || i === 11 || i === 18
            return <rect key={i} x={x} y={y} width="12" height="16" rx="2" fill={wall ? '#1e3a5f' : '#e7d7b1'} />
          })}
          <circle cx="22" cy="24" r="4" fill="#b45309" />
          <circle cx="134" cy="68" r="4" fill="#0f766e" />
        </Frame>
      )
    case 'binary-search':
      return (
        <Frame style={style}>
          {[18, 34, 50, 66, 82, 98, 114, 130].map((x, i) => (
            <rect
              key={x}
              x={x}
              y={i > 2 && i < 6 ? 28 : 40}
              width="12"
              height={i > 2 && i < 6 ? 40 : 28}
              rx="2"
              fill={i === 4 ? '#22d3ee' : i > 2 && i < 6 ? '#164e63' : '#1e293b'}
            />
          ))}
        </Frame>
      )
    case 'fourier-epicycles':
      return (
        <Frame style={style}>
          <circle cx="48" cy="48" r="22" stroke="#7dd3fc" fill="none" />
          <circle cx="66" cy="36" r="12" stroke="#fbbf24" fill="none" />
          <circle cx="74" cy="30" r="6" stroke="#f472b6" fill="none" />
          <path d="M90 48 C110 20, 120 76, 148 48" stroke="#7dd3fc" fill="none" />
        </Frame>
      )
    case 'matrix-transforms':
      return (
        <Frame style={style}>
          <path d="M20 76 L70 76 L92 28 L42 28 Z" fill="#1d4e89" opacity="0.25" stroke="#1d4e89" />
          <path d="M36 76 L36 28" stroke="#b45309" />
          <path d="M36 76 L86 60" stroke="#0f766e" />
        </Frame>
      )
    case 'derivatives-zoom':
      return (
        <Frame style={style}>
          <path d="M16 72 C40 72, 50 20, 80 36 S120 80, 148 28" stroke="#1d4ed8" fill="none" strokeWidth="2" />
          <path d="M60 58 L118 30" stroke="#b91c1c" strokeWidth="2" />
          <circle cx="88" cy="44" r="4" fill="#1d4ed8" />
        </Frame>
      )
    case 'bayes-grid':
      return (
        <Frame style={style}>
          {Array.from({ length: 40 }, (_, i) => (
            <circle
              key={i}
              cx={18 + (i % 10) * 14}
              cy={22 + Math.floor(i / 10) * 16}
              r="4.5"
              fill={i === 3 ? '#e11d48' : i === 14 || i === 27 ? '#4338ca' : '#d6d3d1'}
            />
          ))}
        </Frame>
      )
    case 'monty-hall':
      return (
        <Frame style={style}>
          {[28, 68, 108].map((x, i) => (
            <g key={x}>
              <rect x={x} y="22" width="28" height="52" rx="4" fill={i === 1 ? '#fbbf24' : '#2d1d6b'} />
              <circle cx={x + 20} cy="48" r="2.5" fill="#fff7d6" />
            </g>
          ))}
        </Frame>
      )
    case 'central-limit':
      return (
        <Frame style={style}>
          {[10, 18, 28, 40, 48, 40, 28, 18, 10].map((h, i) => (
            <rect key={i} x={18 + i * 14} y={78 - h} width="10" height={h} rx="2" fill="#4338ca" opacity={0.45 + i * 0.05} />
          ))}
        </Frame>
      )
    case 'orbital-mechanics':
      return (
        <Frame style={style}>
          <circle cx="80" cy="50" r="16" fill="#1d4ed8" />
          <ellipse cx="80" cy="50" rx="46" ry="22" stroke="#7dd3fc" fill="none" />
          <circle cx="126" cy="50" r="4" fill="#fbbf24" />
        </Frame>
      )
    case 'wave-interference':
      return (
        <Frame style={style}>
          <circle cx="52" cy="48" r="10" stroke="#7dd3fc" fill="none" />
          <circle cx="52" cy="48" r="20" stroke="#7dd3fc" fill="none" opacity="0.6" />
          <circle cx="108" cy="48" r="10" stroke="#fbbf24" fill="none" />
          <circle cx="108" cy="48" r="20" stroke="#fbbf24" fill="none" opacity="0.6" />
        </Frame>
      )
    case 'pendulum-phase':
      return (
        <Frame style={style}>
          <path d="M80 16 L80 28" stroke="#1f2933" />
          <path d="M80 28 L108 70" stroke="#1d4ed8" strokeWidth="2" />
          <circle cx="108" cy="70" r="8" fill="#1d4ed8" />
          <ellipse cx="128" cy="48" rx="16" ry="22" stroke="#b91c1c" fill="none" />
        </Frame>
      )
    case 'logic-gates':
      return (
        <Frame style={style}>
          <path d="M16 32 H48" stroke="#4ade80" strokeWidth="3" />
          <path d="M16 64 H48" stroke="#4ade80" strokeWidth="3" />
          <rect x="48" y="24" width="40" height="48" rx="6" fill="#123222" stroke="#4ade80" />
          <path d="M88 48 H140" stroke="#facc15" strokeWidth="3" />
        </Frame>
      )
    case 'venn-sets':
      return (
        <Frame style={style}>
          <circle cx="62" cy="48" r="24" fill="#2563eb" opacity="0.45" />
          <circle cx="98" cy="48" r="24" fill="#db2777" opacity="0.45" />
          <circle cx="80" cy="62" r="24" fill="#eab308" opacity="0.4" />
        </Frame>
      )
    case 'knights-knaves':
      return (
        <Frame style={style}>
          {[32, 80, 128].map((x, i) => (
            <g key={x}>
              <circle cx={x} cy="36" r="12" fill={i === 1 ? '#fb7185' : '#fbbf24'} />
              <rect x={x - 16} y="54" width="32" height="22" rx="6" fill="#2d1d6b" />
            </g>
          ))}
        </Frame>
      )
    case 'pid-controller':
      return (
        <Frame style={style}>
          <path d="M12 70 C30 70, 36 28, 54 40 S78 78, 96 46 S130 30, 148 34" stroke="#22d3ee" fill="none" strokeWidth="2" />
          <path d="M12 36 H148" stroke="#a78bfa" strokeDasharray="4 4" />
        </Frame>
      )
    case 'queueing-theory':
      return (
        <Frame style={style}>
          {[0, 1, 2].map((lane) => (
            <g key={lane}>
              <rect x="108" y={18 + lane * 24} width="36" height="18" rx="4" fill="#0f766e" />
              {[0, 1, 2, 3].slice(0, 4 - lane).map((n) => (
                <circle key={n} cx={24 + n * 18} cy={27 + lane * 24} r="6" fill="#7c3aed" opacity="0.8" />
              ))}
            </g>
          ))}
        </Frame>
      )
    default:
      return (
        <Frame style={style}>
          {Array.from({ length: 18 }, (_, i) => (
            <circle
              key={i}
              cx={24 + (i % 6) * 22}
              cy={24 + Math.floor(i / 6) * 22}
              r="7"
              fill={i % 5 === 0 ? '#be123c' : i % 3 === 0 ? '#0f766e' : '#7dd3c7'}
            />
          ))}
        </Frame>
      )
  }
}
