import type { CSSProperties } from "react"

const bands = [
  { start: 0, length: 20, color: "var(--risk-low)" },
  { start: 20, length: 30, color: "var(--risk-moderate)" },
  { start: 50, length: 25, color: "var(--risk-high)" },
  { start: 75, length: 25, color: "var(--risk-critical)" },
]

export function RiskGauge({ score }: { score: number | null }) {
  return (
    <div className="risk-gauge" aria-hidden>
      <svg viewBox="0 0 240 137" fill="none">
        <path d="M20 120a100 100 0 0 1 200 0" stroke="var(--border)" strokeWidth="15" />
        {score !== null && bands.map(({ start, length, color }) => (
          <path key={start} d="M20 120a100 100 0 0 1 200 0" pathLength="100" stroke={color} strokeWidth="15"
            strokeDasharray={`0 ${start} ${length - 1} 100`} />
        ))}
        {score !== null && <g className="risk-needle" style={{ "--needle-angle": `${score * 1.8}deg` } as CSSProperties}>
          <path d="M120 120 49 120" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <circle cx="120" cy="120" r="6" fill="currentColor" />
        </g>}
        <text x="19" y="136" fill="currentColor" fontSize="10" textAnchor="middle">0</text>
        <text x="221" y="136" fill="currentColor" fontSize="10" textAnchor="middle">100</text>
      </svg>
    </div>
  )
}
