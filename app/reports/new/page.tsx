import Link from "next/link"
import { LockKeyhole } from "lucide-react"
import { EmptyState, PageIntro } from "@/components/layout/page"
import { Button } from "@/components/ui/button"
import { PreviewReportForm } from "@/components/reports/form"
import { currentUser } from "@/lib/auth/server"
import { canPreview, isPreview } from "@/lib/local-preview"

export const metadata = { title: "Report an offer" }
export default async function Page({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const { preview } = await searchParams
  const demo = isPreview(preview)
  const user = demo ? null : await currentUser()
  return (
    <div className="container-narrow page-shell">
      <PageIntro eyebrow="Community safety" title="Report an offer" description="Share an anonymized account for moderation. For urgent financial loss, use the official reporting channels in the safety guide." action={<Button asChild variant="secondary"><Link href="/reports">Back to community reports</Link></Button>} />
      {demo ? <PreviewReportForm /> : <EmptyState icon={LockKeyhole}
        title={user ? "Report submissions are unavailable" : "Sign in to report an offer"}
        description={user ? "The private reporting service will appear here when storage and moderation are connected." : "Live report submission requires an account and the moderation service."}
        action={<>{!user && <Button asChild><Link href="/login">Sign in</Link></Button>}{canPreview() && <Button variant="secondary" asChild><Link href="/reports/new?preview=1">Try the fictional report form</Link></Button>}</>}
      />}
    </div>
  )
}
