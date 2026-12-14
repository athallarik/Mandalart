/** Brand mark: a 3x3 Mandalart block dyed at different depths. */
const LEVELS = [2, 3, 1, 4, 4, 2, 1, 3, 2]

export function Mark({ size = 28, className }) {
  const cell = 8
  const gap = 2
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" className={className} aria-hidden>
      {LEVELS.map((lv, i) => (
        <rect
          key={i}
          x={(i % 3) * (cell + gap)}
          y={Math.floor(i / 3) * (cell + gap)}
          width={cell}
          height={cell}
          rx={1.5}
          fill={i === 4 ? 'var(--kon)' : `var(--level-${lv})`}
        />
      ))}
    </svg>
  )
}
