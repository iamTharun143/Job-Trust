import Link from "next/link"
import { LockKeyhole } from "lucide-react"
import { currentUser } from "@/lib/auth/server"
import { Button } from "@/components/ui/button"
import { EmptyState, PageIntro } from "@/components/layout/page"
import { Workspace } from "@/components/layout/workspace"
import { SignOutButton, ThemeSettings } from "@/components/settings/preferences"

export const dynamic = "force-dynamic"
export const metadata = { title: "Settings" }
export default async function Page() {
  const user = await currentUser()
  return (
    <Workspace>
      <PageIntro eyebrow="My workspace" title="Settings" description="Manage appearance, account access and privacy information." />
      <div className="grid gap-4">
        <section className="panel p-5 sm:p-6"><ThemeSettings /></section>
        {user ? (
          <section className="panel p-5 sm:p-6">
            <h2 className="text-xl font-extrabold">Account</h2>
            <p className="mt-1 break-all text-sm text-muted-foreground">{user.email}</p>
            <div className="mt-4 flex flex-wrap gap-2"><SignOutButton /><Button asChild variant="secondary"><Link href="/forgot-password">Reset password</Link></Button></div>
          </section>
        ) : <EmptyState icon={LockKeyhole} title="You’re using JobTrust as a guest" description="Sign in to access your account or keep using the public tools." action={<Button asChild variant="secondary"><Link href="/login">Sign in</Link></Button>} />}
        <section className="panel p-5 sm:p-6">
          <h2 className="text-xl font-extrabold">Privacy</h2>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">Your original offer text is used to return the scan result and is excluded from stored history.</p>
          <Link href="/privacy" className="inline-link mt-3 inline-block text-sm">Read the privacy notice</Link>
        </section>
      </div>
    </Workspace>
  )
}
