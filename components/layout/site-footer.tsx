import Link from "next/link"
import { ShieldCheck } from "lucide-react"

const groups = [
  { title: "Tools", links: [["Scam scanner", "/scan"], ["Company verification", "/verify"], ["Recruiter checker", "/recruiter"]] },
  { title: "Workspace", links: [["Dashboard", "/dashboard"], ["Community reports", "/reports"], ["Settings", "/settings"], ["Admin", "/admin"]] },
  { title: "Resources", links: [["Safety guide", "/help"], ["Privacy", "/privacy"], ["Terms", "/terms"]] },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container-page grid gap-x-8 gap-y-8 py-10 sm:grid-cols-3 lg:grid-cols-[1.7fr_1fr_1fr_1fr]">
        <div className="sm:col-span-3 lg:col-span-1">
          <Link href="/" className="wordmark inline-flex items-center gap-2.5" aria-label="JobTrust home">
            <span className="wordmark-mark"><ShieldCheck size={20} aria-hidden /></span>
            JobTrust
          </Link>
          <p className="mt-4 max-w-64 text-sm leading-6 text-muted-foreground">Screen job and internship offers before you take the next step.</p>
        </div>
        {groups.map(({ title, links }) => (
          <div key={title}>
            <h2 className="font-sans text-sm font-semibold tracking-normal">{title}</h2>
            <ul className="mt-3 grid gap-2.5">
              {links.map(([label, href]) => <li key={href}><Link href={href} className="text-sm text-muted-foreground hover:text-foreground hover:underline">{label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="container-page flex flex-wrap justify-between gap-2 py-4 text-[13px] text-muted-foreground">
          <span>JobTrust</span><span>Verify before you apply.</span>
        </div>
      </div>
    </footer>
  )
}
