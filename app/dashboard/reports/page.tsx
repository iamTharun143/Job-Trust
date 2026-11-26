import Link from "next/link"
import { MessageSquareWarning } from "lucide-react"
import { EmptyState, PageIntro } from "@/components/layout/page"
import { Workspace } from "@/components/layout/workspace"
import { Button } from "@/components/ui/button"
import { currentUser } from "@/lib/auth/server"

export const dynamic = "force-dynamic"
export const metadata = { title: "My reports" }
export default async function Page() {
  const user = await currentUser()
  return (
    <Workspace>
      <PageIntro eyebrow="My workspace" title="My reports" description="Track the review status of reports associated with your account." />
      <EmptyState icon={MessageSquareWarning} title={user ? "No reports to show" : "Sign in to view your reports"}
        description={user ? "Report history will appear here when storage is available." : "Reports are private until a moderator publishes a de-identified summary."}
        action={<Button asChild><Link href={user ? "/reports/new" : "/login"}>{user ? "Open report form" : "Sign in"}</Link></Button>} />
    </Workspace>
  )
}
