/** Brand mark: a 3x3 block in sage consistency shades with the goal in terracotta. */
const FILL = [3, 4, 2, 4, -1, 3, 2, 4, 1]

export function Mark({ size = 28, className }) {
  const c = 8.5
  const g = 1.25
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" className={className} aria-hidden>
      {FILL.map((lv, i) => (
        <rect key={i} x={(i % 3) * (c + g)} y={Math.floor(i / 3) * (c + g)} width={c} height={c} rx={1.5}
          fill={lv === -1 ? 'var(--goal-bg)' : `var(--level-${lv})`} />
      ))}
    </svg>
  )
}
