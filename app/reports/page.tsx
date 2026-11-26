import Link from "next/link"
import { MessageSquarePlus } from "lucide-react"
import { PageIntro } from "@/components/layout/page"
import { ReportList } from "@/components/reports/list"
import { Button } from "@/components/ui/button"
import { canPreview } from "@/lib/local-preview"

export const metadata = { title: "Community reports" }
export default function Page() {
  return (
    <div className="container-narrow page-shell">
      <PageIntro eyebrow="Community safety" title="Community reports" description="Review de-identified examples of suspicious recruitment offers." action={<Button asChild><Link href="/reports/new"><MessageSquarePlus aria-hidden />Report an offer</Link></Button>} />
      <ReportList allowPreview={canPreview()} />
    </div>
  )
}
