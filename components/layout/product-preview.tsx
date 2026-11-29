"use client"

import Link from "next/link"
import { Building2, ChevronRight, FileSearch, MailCheck, MessageSquareWarning, ScanLine, ShieldCheck, Wallet } from "lucide-react"
import { Tabs } from "radix-ui"
import { useTranslations } from "@/components/layout/language"
import { RiskGauge } from "@/components/scan/risk-gauge"

const products = [
  { id: "scanner", icon: ScanLine, label: "Job Scam Scanner", href: "/scan?example=1", title: "Internship offer assessment", details: ["Upfront registration fee requested", "Pressure to act immediately"] },
  { id: "company", icon: Building2, label: "Company verification", href: "/verify", title: "Domain evidence", details: ["A record", "Mail records"] },
  { id: "recruiter", icon: MailCheck, label: "Recruiter Intelligence", href: "/recruiter", title: "Registrable domains differ", details: ["Company website", "Recruiter email"] },
  { id: "reports", icon: MessageSquareWarning, label: "Community reports", href: "/reports", title: "Public summaries", details: ["Filter by category", "Read summaries as community accounts"] },
] as const

export function ProductPreview() {
  const t = useTranslations()
  return (
    <Tabs.Root defaultValue="scanner" className="product-preview" id="product">
      <div className="preview-chrome">
        <div className="preview-dots" aria-hidden><i /><i /><i /></div>
        <span className="preview-address"><ShieldCheck size={13} aria-hidden />JobTrust</span>
        <span className="preview-label">{t("Fictional example")}</span>
      </div>
      <Tabs.List className="preview-tabs" aria-label={t("Product capabilities")}>
        {products.map(({ id, label, icon: Icon }) => <Tabs.Trigger className="preview-tab" key={id} value={id}><Icon size={16} aria-hidden />{t(label)}</Tabs.Trigger>)}
      </Tabs.List>
      {products.map(({ id, icon: Icon, label, title, href, details }) => (
        <Tabs.Content key={id} value={id} className="preview-body">
          <div className="preview-main">
            <p className="preview-kicker"><Icon size={17} aria-hidden />{t(label)}</p>
            <h2>{t(title)}</h2>
            {id === "scanner" ? (
              <div className="preview-assessment">
                <div><span className="badge" data-tone="danger">{t("High risk")}</span><p className="preview-number">50<small> / 100</small></p><p>{t("Risk index")}</p></div>
                <RiskGauge score={50} />
              </div>
            ) : <p className="preview-note">{t("See the checks and their limitations in the live tool.")}</p>}
          </div>
          <section className="preview-details" aria-label={t("Evidence you can read")}>
            <h3><FileSearch size={17} aria-hidden />{t(id === "scanner" ? "Observed warning signs" : "Evidence you can read")}</h3>
            {details.map(detail => <p key={detail}><Wallet size={15} aria-hidden />{t(detail)}</p>)}
            <Link href={href} className="preview-link">{t(id === "scanner" ? "Try a sample" : "Open tool")}<ChevronRight size={15} aria-hidden /></Link>
          </section>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  )
}
