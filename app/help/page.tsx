import { protectedAccount } from "@/lib/auth/server"
import { getTranslations } from "@/lib/i18n/server"
import Link from "next/link"
import { Building2, LockKeyhole, Wallet } from "lucide-react"
import { PageIntro, Notice } from "@/components/layout/page"
import { Button } from "@/components/ui/button"

export const metadata = { title: "Job safety guide" }

const guidance = [
  { icon: Wallet, title: "Keep fees and deposits out of hiring", text: "Pause if someone asks for a registration fee, equipment payment or refundable deposit to secure an offer. Confirm the process with the company independently." },
  { icon: LockKeyhole, title: "Keep credentials private", text: "Never share your OTP, password or UPI PIN with someone who claims to be a recruiter. Verify the hiring process before sharing identity or banking documents." },
  { icon: Building2, title: "Find the vacancy yourself", text: "Use the company’s careers page and a known contact number or email. Ask them directly about the job reference and the recruiter." },
]

export default async function Page() {
  await protectedAccount("/help")
  const t = await getTranslations()
  return (
    <div className="container-narrow page-shell">
      <PageIntro eyebrow={t("Safety resources")} title={t("Job safety guide")} description={t("Steps you can take before accepting an offer or after a suspicious request.")} />
      <div className="grid gap-3">
        {guidance.map(({ icon: Icon, title, text }) => <section className="panel flex gap-3 p-5" key={title}>
          <span className="icon-tile"><Icon aria-hidden /></span>
          <div><h2 className="text-lg font-extrabold">{t(title)}</h2><p className="mt-1.5 text-sm leading-6 text-muted-foreground">{t(text)}</p></div>
        </section>)}
        <Notice title={t("If money has already been transferred")} tone="warn">
          {t("Contact your bank or payment service promptly and keep your transaction details and messages. In India, call 1930 for financial cyber fraud.")}
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
            <a className="inline-link" href="tel:1930">1930</a>
            <a className="inline-link" href="https://cybercrime.gov.in/">{t("National Cyber Crime Reporting Portal")}</a>
          </div>
          <p className="mt-2">{t("Check the portal for current guidance.")}</p>
        </Notice>
        <div><Button asChild><Link href="/scan">{t("Check a job offer")}</Link></Button></div>
      </div>
    </div>
  )
}
