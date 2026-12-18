import { initials, seeded } from "@/lib/format"

/**
 * Generated artwork for projects without a screenshot: an "eclipse" ring
 * (a nod to the hero artwork), a dot matrix and the project monogram.
 * Deterministic per project id.
 */
export function ProjectCover({
  id,
  name,
  showMonogram = true,
  className = "",
}: {
  id: string
  name: string
  showMonogram?: boolean
  className?: string
}) {
  const rand = seeded(id)
  const uid = `c-${id}`
  const hue = 155 + Math.round(rand() * 25)
  const cx = 230 + rand() * 120
  const cy = 70 + rand() * 90
  const r = 58 + rand() * 50
  const arc = 0.35 + rand() * 0.45
  const rotation = Math.round(rand() * 360)
  const circumference = 2 * Math.PI * r

  const dots: { x: number; y: number; lit: boolean }[] = []
  for (let gx = 0; gx < 25; gx++) {
    for (let gy = 0; gy < 16; gy++) {
      dots.push({ x: 10 + gx * 16, y: 8 + gy * 16, lit: rand() < 0.06 })
    }
  }

  const lines = Array.from({ length: 4 }, (_, i) => {
    const y = 40 + i * 45 + rand() * 20
    const amp = 6 + rand() * 14
    return `M -10 ${y} C 100 ${y - amp}, 200 ${y + amp}, 410 ${y - amp / 2}`
  })

  return (
    <svg
      viewBox="0 0 400 250"
      preserveAspectRatio="xMidYMid slice"
      className={`h-full w-full ${className}`}
      aria-hidden
    >
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={`hsl(${hue} 30% 9%)`} />
          <stop offset="100%" stopColor={`hsl(${hue} 35% 4%)`} />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx={cx / 400} cy={cy / 250} r="0.55">
          <stop offset="0%" stopColor={`hsl(${hue} 70% 65%)`} stopOpacity="0.35" />
          <stop offset="45%" stopColor={`hsl(${hue} 70% 45%)`} stopOpacity="0.08" />
          <stop offset="100%" stopColor={`hsl(${hue} 70% 45%)`} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-mono`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f2fbf8" stopOpacity="0.95" />
          <stop offset="100%" stopColor={`hsl(${hue} 60% 70%)`} stopOpacity="0.55" />
        </linearGradient>
        <filter id={`${uid}-blur`}>
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      <rect width="400" height="250" fill={`url(#${uid}-bg)`} />
      <rect width="400" height="250" fill={`url(#${uid}-glow)`} />

      {dots.map((d, i) => (
        <circle
          key={i}
          cx={d.x}
          cy={d.y}
          r={d.lit ? 1.4 : 0.8}
          fill={d.lit ? `hsl(${hue} 80% 75%)` : "#9fc9bc"}
          opacity={d.lit ? 0.9 : 0.12}
        />
      ))}

      {lines.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={`hsl(${hue} 50% 60%)`} strokeOpacity={0.07} strokeWidth="1" />
      ))}

      <g transform={`rotate(${rotation} ${cx} ${cy})`}>
        <circle cx={cx} cy={cy} r={r + 14} fill="none" stroke={`hsl(${hue} 40% 60%)`} strokeOpacity="0.12" />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={`hsl(${hue} 80% 75%)`}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={`${circumference * arc} ${circumference}`}
          filter={`url(#${uid}-blur)`}
          opacity="0.8"
        />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={`hsl(${hue} 90% 88%)`}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={`${circumference * arc} ${circumference}`}
        />
      </g>

      {showMonogram && (
        <text
          x="26"
          y="222"
          fill={`url(#${uid}-mono)`}
          style={{ fontFamily: "var(--font-ibm), ui-monospace, monospace", fontWeight: 500, letterSpacing: "-0.03em" }}
          fontSize="92"
        >
          {initials(name)}
        </text>
      )}
    </svg>
  )
}
