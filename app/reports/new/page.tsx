import { getTranslations } from "@/lib/i18n/server"
import Link from "next/link"
import { LockKeyhole } from "lucide-react"
import { EmptyState, PageIntro } from "@/components/layout/page"
import { Button } from "@/components/ui/button"
import { ReportForm } from "@/components/reports/form"
import { serviceClient } from "@/lib/auth/service"
import { protectedAccount } from "@/lib/auth/server"

export const metadata = { title: "Report an offer" }
export default async function Page() {
  const t = await getTranslations()
  const user = (await protectedAccount("/reports/new"))?.user
  return (
    <div className="container-narrow page-shell">
      <PageIntro eyebrow={t("Community safety")} title={t("Report an offer")} description={t("Share an anonymized account for moderation. For urgent financial loss, use the official reporting channels in the safety guide.")} action={<Button asChild variant="secondary"><Link href="/reports">{t("Back to community reports")}</Link></Button>} />
      {user?.email_confirmed_at && serviceClient() ? <ReportForm /> : <EmptyState icon={LockKeyhole}
        title={t("Report submissions are unavailable")}
        description={t("Report submission requires a confirmed email and a configured reporting service.")}
      />}
    </div>
  )
}
