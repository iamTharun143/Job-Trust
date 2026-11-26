import Link from "next/link"
import { Shield } from "lucide-react"
import { authClient, currentUser } from "@/lib/auth/server"
import { EmptyState, Notice, PageIntro } from "@/components/layout/page"
import { Workspace } from "@/components/layout/workspace"
import { Button } from "@/components/ui/button"
import { PreviewQueue } from "@/components/admin/queue"
import { canPreview, isPreview } from "@/lib/local-preview"

export const metadata = { title: "Moderation" }
export default async function Page({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const { preview } = await searchParams
  const demo = isPreview(preview)
  const user = demo ? null : await currentUser()
  const supabase = user ? await authClient() : null
  const role = supabase && user ? await supabase.from("user_roles").select("role").eq("user_id", user.id).maybeSingle() : null
  const authorized = role?.data?.role === "admin" || role?.data?.role === "moderator"

  return (
    <Workspace staff={demo || authorized}>
      <PageIntro eyebrow="Staff workspace" title="Moderation" description="Review community reports and protect identifying details before publishing a summary." />
      {demo ? (
        <div className="grid gap-4">
          <Notice title="Fictional moderation preview">This queue uses sample content. <Link className="inline-link" href="/admin">Exit preview</Link></Notice>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="panel p-4"><p className="text-sm font-semibold text-muted-foreground">Sample pending reports</p><p className="mt-1 font-heading text-3xl font-extrabold">2</p></div>
            <div className="panel p-4"><p className="text-sm font-semibold text-muted-foreground">Sample approved reports</p><p className="mt-1 font-heading text-3xl font-extrabold">1</p></div>
          </div>
          <PreviewQueue />
        </div>
      ) : <EmptyState icon={Shield}
        title={authorized ? "Live moderation is unavailable" : "Staff access required"}
        description={authorized ? "The live queue and audit history will be available when reporting storage is connected." : "An account with moderator or administrator access is required to open the live queue."}
        action={<>{!user && <Button asChild><Link href="/login">Sign in</Link></Button>}{canPreview() && <Button asChild variant="secondary"><Link href="/admin?preview=1">View fictional moderation queue</Link></Button>}</>}
      />}
    </Workspace>
  )
}
