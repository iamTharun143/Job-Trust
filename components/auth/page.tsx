import Link from "next/link"
import { LockKeyhole, ScanLine, ShieldCheck } from "lucide-react"
import { AuthForm } from "./form"
import { authConfig } from "@/lib/auth/config"
import { currentUser } from "@/lib/auth/server"
import type { AuthMode } from "@/lib/auth/schema"
import { EmptyState, Notice } from "@/components/layout/page"
import { Button } from "@/components/ui/button"

const account = {
  login: { title: "Sign in", description: "Access your private JobTrust workspace.", link: "/register", label: "Create an account" },
  register: { title: "Create an account", description: "Set up your private workspace. Guest scans are also available.", link: "/login", label: "Sign in" },
  "forgot-password": { title: "Reset your password", description: "We’ll send a reset link to the email on your account.", link: "/login", label: "Back to sign in" },
  "reset-password": { title: "Set a new password", description: "Choose a strong password you don’t use anywhere else.", link: "/login", label: "Back to sign in" },
}

export async function AccountPage({ mode, callbackFailed }: { mode: AuthMode; callbackFailed?: boolean }) {
  const info = account[mode]
  const available = Boolean(authConfig())
  const resetAllowed = mode !== "reset-password" || Boolean(await currentUser())
  return (
    <div className="container-page page-shell">
      <div className="panel auth-frame">
        <aside className="auth-side">
          <div>
            <span className="inline-grid size-12 place-items-center rounded-xl border border-[#536eab] bg-[#233e70]"><ShieldCheck size={25} aria-hidden /></span>
            <p className="mt-5 font-heading text-3xl font-extrabold leading-tight tracking-tight">A private place to review suspicious offers</p>
            <p className="mt-3 text-sm leading-6 text-[#d6e4fc]">Keep safety checks separate from your applications and follow up through channels you trust.</p>
          </div>
          <Link href="/scan" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#dce9ff] underline underline-offset-4"><ScanLine size={16} aria-hidden />Scan as a guest</Link>
        </aside>
        <section className="auth-main">
          <h1 className="page-title">{info.title}</h1>
          <p className="page-lead text-sm">{info.description}</p>
          {!available && <div className="mt-4"><Notice title="Account service is unavailable">Connect Supabase to use real account features.</Notice></div>}
          {resetAllowed ? <AuthForm mode={mode} available={available} callbackFailed={callbackFailed} /> :
            <div className="mt-4"><EmptyState icon={LockKeyhole} title="Recovery session required" description="Request a password reset link and open it in this browser." action={<Button asChild><Link href="/forgot-password">Request a reset link</Link></Button>} /></div>}
          <Link className="inline-link mt-5 inline-block text-sm" href={info.link}>{info.label}</Link>
        </section>
      </div>
    </div>
  )
}
