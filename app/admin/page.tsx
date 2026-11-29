import { notFound, redirect } from "next/navigation"
import { signInPath } from "@/lib/auth/destination"
import { staffAccount } from "@/lib/db/reports"
import { LiveQueue } from "@/components/admin/live-queue"
import { reportPageSchema, reportStatusSchema } from "@/lib/validation/forms"
import { PageIntro } from "@/components/layout/page"
import { Workspace } from "@/components/layout/workspace"

export const dynamic = "force-dynamic"
export const metadata = { title: "Moderation" }
export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const { status, page } = await searchParams
  const { account, authorized } = await staffAccount()
  if (!account) redirect(signInPath("/admin"))
  if (!authorized) notFound()
  const parsedStatus = reportStatusSchema.safeParse(status)
  const parsedPage = reportPageSchema.safeParse(page ?? 1)

  return (
    <Workspace staff={authorized}>
      <PageIntro eyebrow="Staff workspace" title="Moderation" description="Review community reports and protect identifying details before publishing a summary." />
      <LiveQueue client={account.client} status={parsedStatus.success ? parsedStatus.data : "pending"} page={parsedPage.success ? parsedPage.data : 1} />
    </Workspace>
  )
}
