import { AlertTriangle, Info, LoaderCircle, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import Link from "next/link"

export function PageIntro({ eyebrow, title, description, action }: {
  eyebrow?: string; title: string; description?: string; action?: ReactNode
}) {
  return (
    <header className="page-intro mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow mb-2.5">{eyebrow}</p>}
        <h1 className="page-title">{title}</h1>
        {description && <p className="page-lead">{description}</p>}
      </div>
      {action}
    </header>
  )
}

export function Notice({ children, tone = "info", title }: {
  children: ReactNode; tone?: "info" | "warn"; title?: string
}) {
  const Icon = tone === "warn" ? AlertTriangle : Info
  return (
    <div className="notice" data-tone={tone}>
      <Icon aria-hidden />
      <div className="text-sm leading-6">
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description, action }: {
  icon: LucideIcon; title: string; description?: string; action?: ReactNode
}) {
  return (
    <section className="panel grid justify-items-center p-7 text-center sm:p-10">
      <span className="icon-tile" aria-hidden><Icon /></span>
      <h2 className="mt-4 text-xl font-bold">{title}</h2>
      {description && <p className="mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>}
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </section>
  )
}

export function Busy({ label }: { label: string }) {
  return <span className="inline-flex items-center gap-2" role="status"><LoaderCircle className="animate-spin" aria-hidden />{label}</span>
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="inline-link text-sm">{children}</Link>
}
