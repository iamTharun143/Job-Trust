import { protectedAccount } from "@/lib/auth/server"
import { currentLocale, getTranslations } from "@/lib/i18n/server"
import type { Metadata } from "next"
import Link from "next/link"
import { Clock, LockKeyhole, ScanLine, ShieldAlert, Wallet } from "lucide-react"
import { Notice, PageIntro } from "@/components/layout/page"
import { ScannerForm } from "@/components/scan/form"

export const metadata: Metadata = { title: "Scam scanner" }

export default async function ScanPage({ searchParams }: { searchParams: Promise<{ example?: string }> }) {
  await protectedAccount("/scan")
  const t = await getTranslations()
  const { example } = await searchParams
  return (
    <div className="container-page page-shell">
      <PageIntro eyebrow={t("Offer screening")} title={t("Scan a job offer")} description={t("Paste a job description, internship email or recruiter message to check for common warning signs.")} />
      <div className="tool-layout">
        <ScannerForm initialDemo={example === "1"} locale={await currentLocale()} />
        <aside className="grid gap-4">
          <section className="panel p-5">
            <span className="icon-tile"><ScanLine aria-hidden /></span>
            <h2 className="mt-3 text-xl font-extrabold">{t("What the scanner looks for")}</h2>
            <ul className="mt-4 grid gap-3 text-sm leading-5 text-muted-foreground">
              <li className="flex gap-2.5"><Wallet size={17} className="shrink-0 text-primary" aria-hidden />{t("Requests for registration or equipment fees")}</li>
              <li className="flex gap-2.5"><ShieldAlert size={17} className="shrink-0 text-primary" aria-hidden />{t("Unusual requests for credentials or bank details")}</li>
              <li className="flex gap-2.5"><Clock size={17} className="shrink-0 text-primary" aria-hidden />{t("Pressure to respond or pay quickly")}</li>
            </ul>
            <Link className="inline-link mt-5 inline-block text-sm" href="/help">{t("Read the job safety guide")}</Link>
          </section>
          <Notice title={t("Private scan")}><LockKeyhole className="sr-only" aria-hidden />{t("Your original offer text is never saved. Remove personal details before you paste it.")}</Notice>
          <Notice title={t("Limits of these checks")}>{t("A scan highlights warning signs. Confirm the recruiter and vacancy through a contact you find independently.")}</Notice>
        </aside>
      </div>
    </div>
  )
}
