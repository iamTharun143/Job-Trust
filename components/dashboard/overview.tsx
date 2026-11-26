import Link from "next/link"
import { Activity, FileSearch, LayoutDashboard, LockKeyhole, MessageSquareWarning, ScanLine, ShieldAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmptyState, Notice, PageIntro } from "@/components/layout/page"
import { Workspace } from "@/components/layout/workspace"
import { authConfig } from "@/lib/auth/config"
import { currentUser } from "@/lib/auth/server"
import { canPreview, isPreview } from "@/lib/local-preview"

const sampleActivity = [
  { title: "Northstar Talent Lab internship", type: "Text scan", label: "High risk", tone: "danger", value: "50 / 100" },
  { title: "Letter from a design studio", type: "Text scan", label: "Few observed warning signs", tone: "info", value: "0 / 100" },
  { title: "Contractor onboarding email", type: "Text scan", label: "Use caution", tone: "warn", value: "25 / 100" },
]

export async function DashboardOverview({ preview }: { preview?: string }) {
  const demo = isPreview(preview)
  const user = demo ? null : await currentUser()
  const available = Boolean(authConfig())
  return (
    <Workspace>
      <PageIntro eyebrow="My workspace" title="Dashboard" description="Keep track of your screening activity and reports." action={<Button asChild><Link href="/scan"><ScanLine aria-hidden />New scan</Link></Button>} />
      {demo ? (
        <div className="grid gap-5">
          <Notice title="Fictional dashboard preview">All activity and counts on this screen are examples. <Link className="inline-link" href="/dashboard">Exit preview</Link></Notice>
          <div className="grid gap-3 min-[540px]:grid-cols-3">
            {[["Saved scans", "3", FileSearch], ["High-risk scans", "1", ShieldAlert], ["Submitted reports", "0", MessageSquareWarning]].map(([label, count, Icon]) => {
              const CardIcon = Icon as typeof FileSearch
              return <div key={String(label)} className="panel p-4"><span className="icon-tile"><CardIcon aria-hidden /></span><p className="mt-3 text-sm font-semibold text-muted-foreground">{String(label)}</p><p className="mt-1 font-heading text-3xl font-extrabold">{String(count)}</p></div>
            })}
          </div>
          <section className="panel p-5">
            <div className="flex items-center gap-3"><Activity size={20} aria-hidden /><h2 className="text-xl font-extrabold">Recent sample scans</h2></div>
            <ul className="mt-3 divide-y divide-border">
              {sampleActivity.map((item) => <li key={item.title} className="flex flex-wrap items-center justify-between gap-2 py-4"><div><p className="text-sm font-semibold">{item.title}</p><p className="mt-1 text-xs text-muted-foreground">{item.type} · {item.value}</p></div><span className="badge" data-tone={item.tone}>{item.label}</span></li>)}
            </ul>
          </section>
        </div>
      ) : (
        <div className="grid gap-4">
          {!available && <Notice title="Account service is unavailable">Guest scanning is available while Supabase is unconfigured.</Notice>}
          <EmptyState
            icon={user ? LayoutDashboard : LockKeyhole}
            title={user ? "No saved scans to show" : "Your private workspace"}
            description={user ? "Scan history and report status will appear here when storage is connected." : "Sign in to access your account workspace. You can also check an offer as a guest."}
            action={<>{user ? <Button asChild><Link href="/scan">Scan a job offer</Link></Button> : <Button asChild><Link href="/login">Sign in</Link></Button>}{canPreview() && <Button asChild variant="secondary"><Link href="/dashboard?preview=1">View fictional dashboard</Link></Button>}</>}
          />
        </div>
      )}
    </Workspace>
  )
}
