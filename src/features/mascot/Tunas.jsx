import { cn } from '@/shared/lib/cn'

const LEAVES = [
  ['M60 58 C40 52 34 38 40 30 C52 32 60 44 60 58Z', 'var(--level-3)'],
  ['M60 50 C80 44 88 30 82 22 C68 24 60 36 60 50Z', 'var(--done)'],
  ['M60 40 C46 32 44 20 50 14 C60 18 62 30 60 40Z', 'var(--level-4)'],
  ['M60 34 C74 26 78 14 72 8 C64 12 60 22 60 34Z', 'var(--level-3)'],
]

function Face({ face }) {
  if (face === 'happy') {
    return (
      <>
        <path d="M43 93q5-6 10 0M67 93q5-6 10 0" stroke="var(--ink)" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        <path d="M51 100q9 11 18 0z" fill="var(--ink)" />
      </>
    )
  }
  if (face === 'wow') {
    return (
      <>
        <circle cx="48" cy="91" r="5" fill="var(--ink)" /><circle cx="72" cy="91" r="5" fill="var(--ink)" />
        <circle cx="49.5" cy="89.5" r="1.6" fill="#fff" /><circle cx="73.5" cy="89.5" r="1.6" fill="#fff" />
        <ellipse cx="60" cy="104" rx="5" ry="6" fill="var(--ink)" />
      </>
    )
  }
  return (
    <>
      <circle cx="48" cy="92" r="4" fill="var(--ink)" /><circle cx="72" cy="92" r="4" fill="var(--ink)" />
      <path d="M53 101q7 6 14 0" stroke="var(--ink)" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  )
}

function Flower() {
  const petals = Array.from({ length: 5 }, (_, i) => {
    const a = (i * 2 * Math.PI) / 5 - Math.PI / 2
    return <circle key={i} cx={9 * Math.cos(a)} cy={9 * Math.sin(a)} r="5" fill="var(--surface)" stroke="#e9d9b8" />
  })
  return <g transform="translate(60 12)">{petals}<circle r="5.5" fill="var(--sun)" /></g>
}

/**
 * Tunas, the mascot: a terracotta pot with a sage sprout that grows with your streaks.
 * @param {{size?: number, leaves?: number, face?: 'smile'|'happy'|'wow', flower?: boolean, motion?: 'bob'|'nod'|'hop'|'grow'|null, className?: string, title?: string}} props
 */
export function Tunas({ size = 96, leaves = 2, face = 'smile', flower = false, motion = null, className, title }) {
  const top = 62 - leaves * 6
  return (
    <svg width={size} height={size * (130 / 120)} viewBox="0 0 120 130" className={cn('tunas overflow-visible', motion && `tunas-${motion}`, className)}
      role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <ellipse cx="60" cy="124" rx="30" ry="4" fill="rgb(43 38 32 / 0.14)" />
      <g className="tunas-body">
        <g className="tunas-sprout">
          <path d={`M60 72 L60 ${top}`} stroke="var(--done)" strokeWidth="4" strokeLinecap="round" />
          {LEAVES.slice(0, Math.max(0, Math.min(4, leaves))).map(([d, fill]) => <path key={d} d={d} fill={fill} />)}
          {flower && <Flower />}
        </g>
        <path d="M28 74 H92 L84 120 Q83 123 80 123 H40 Q37 123 36 120 Z" fill="var(--kon)" />
        <rect x="24" y="66" width="72" height="14" rx="5" fill="#c9653f" />
        <path d="M30 80 H90" stroke="#9a4325" strokeWidth="2" opacity=".5" />
        <Face face={face} />
        <ellipse cx="40" cy="100" rx="5" ry="3" fill="#e08a66" opacity=".7" />
        <ellipse cx="80" cy="100" rx="5" ry="3" fill="#e08a66" opacity=".7" />
      </g>
    </svg>
  )
}
