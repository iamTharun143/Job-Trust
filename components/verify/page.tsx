import Link from "next/link"
import { Building2, MailCheck } from "lucide-react"
import { Notice, PageIntro } from "@/components/layout/page"
import { VerifierForm } from "./form"

export function VerificationPage({ recruiter = false }: { recruiter?: boolean }) {
  const Icon = recruiter ? MailCheck : Building2
  return (
    <div className="container-page page-shell">
      <PageIntro eyebrow="Domain evidence"
        title={recruiter ? "Recruiter checker" : "Company verification"}
        description={recruiter ? "Compare the recruiter’s email domain with a company website you found independently." : "Look up the public DNS records for a claimed company website."} />
      <div className="tool-layout">
        <VerifierForm recruiter={recruiter} />
        <aside className="grid gap-4">
          <section className="panel p-5">
            <span className="icon-tile"><Icon aria-hidden /></span>
            <h2 className="mt-3 text-xl font-extrabold">{recruiter ? "Find the official domain first" : "What a DNS record shows"}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{recruiter ? "Look up the company yourself and check the exact spelling of the domain. An agency may use a different domain, so ask the company directly." : "Address records show that a domain points somewhere. Mail records show that a domain has mail routing. Use the company’s careers channel to confirm the vacancy."}</p>
            <Link href={recruiter ? "/verify" : "/recruiter"} className="inline-link mt-4 inline-block text-sm">{recruiter ? "Check the company domain" : "Compare a recruiter email"}</Link>
          </section>
          <Notice title="Limits of these checks">Domain records cannot confirm who sent a message, that a mailbox exists, or that somebody works for the company.</Notice>
        </aside>
      </div>
    </div>
  )
}
