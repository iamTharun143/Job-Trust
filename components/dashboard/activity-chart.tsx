"use client"

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { useTranslations } from "@/components/layout/language"

export function ActivityChart({ points }: { points: { day: string; scans: number }[] }) {
  const t = useTranslations()
  return (
    <>
      <div className="activity-chart" aria-hidden>
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
            <XAxis dataKey="day" tickFormatter={day => day.slice(5)} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} minTickGap={20} />
            <YAxis width={28} allowDecimals={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "var(--card)", color: "var(--foreground)", borderColor: "var(--border)" }} itemStyle={{ color: "var(--foreground)" }} />
            <Bar name={t("Saved scans")} dataKey="scans" fill="var(--blue-text)" radius={[3, 3, 0, 0]} maxBarSize={28} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="sr-only">{points.map(({ day, scans }) => <li key={day}><time dateTime={day}>{day}</time> · {t("{count} saved scans").replace("{count}", String(scans))}</li>)}</ul>
    </>
  )
}
