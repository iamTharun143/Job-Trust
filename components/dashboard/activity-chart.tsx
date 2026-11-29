"use client"

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

export function ActivityChart({ points }: { points: { day: string; scans: number }[] }) {
  return (
    <>
      <div className="activity-chart" aria-hidden>
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <AreaChart data={points} margin={{ top: 12, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
            <XAxis dataKey="day" tickFormatter={day => day.slice(5)} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} minTickGap={20} />
            <YAxis width={30} allowDecimals={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "var(--card)", color: "var(--foreground)", borderColor: "var(--border)" }} />
            <Area dataKey="scans" type="monotone" stroke="var(--good)" strokeWidth={2} fill="var(--good)" fillOpacity={0.12} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <ul className="sr-only">{points.map(({ day, scans }) => <li key={day}><time dateTime={day}>{day}</time>{": "}{scans}</li>)}</ul>
    </>
  )
}
