import Link from "next/link"
import { BriefcaseBusiness, LockKeyhole, MailCheck, ScanLine, ShieldCheck } from "lucide-react"
import { getTranslations } from "@/lib/i18n/server"
import { authConfig } from "@/lib/auth/config"
import { currentUser } from "@/lib/auth/server"
import { recoveryAllowed } from "@/lib/security/recovery"
import type { AuthMode } from "@/lib/auth/schema"
import { EmptyState, Notice } from "@/components/layout/page"
import { Button } from "@/components/ui/button"
import { AuthForm } from "./form"

type Screen = AuthMode | "check-email" | "password-reset-success"
const content: Record<Screen, { title: string; description: string; href: string; action: string }> = {
  login: { title: "Welcome back", description: "Sign in to protect your next career move.", href: "/register", action: "Create an account" },
  register: { title: "Create an account", description: "Set up your private JobTrust workspace.", href: "/login", action: "Already have an account? Sign in" },
  "forgot-password": { title: "Reset your password", description: "Enter the email address you use for JobTrust.", href: "/login", action: "Back to sign in" },
  "reset-password": { title: "Set a new password", description: "Choose a strong password you don’t use anywhere else.", href: "/login", action: "Back to sign in" },
  "resend-verification": { title: "Verify your email", description: "Open the verification link in this browser to activate your account. If you didn’t receive it, check spam or request another link.", href: "/login", action: "Back to sign in" },
  "check-email": { title: "Check your email", description: "If an account exists, a password reset link will be sent to that address. Open it in this browser.", href: "/forgot-password", action: "Request another link" },
  "password-reset-success": { title: "Password updated", description: "Sign in again with your new password.", href: "/login", action: "Sign in" },
}

const highlights = [
  [ScanLine, "Intelligent scam detection"],
  [BriefcaseBusiness, "Recruiter and company intelligence"],
  [LockKeyhole, "Privacy-focused analysis"],
] as const

function ShieldIllustration() {
  return (
    <svg aria-hidden="true" className="auth-illustration" viewBox="0 0 420 172" fill="none">
      <path d="M26 86h368M210 12v148M64 34h292M64 138h292" stroke="#60558f" opacity=".4" strokeDasharray="3 7" />
      <path d="M92 86l47-51h142l47 51-47 51H139l-47-51Z" stroke="#4b4277" />
      <path d="M139 35v102m142-102v102" stroke="#4b4277" />
      <path d="M210 27c-16 11-31 16-51 20v36c0 38 20 55 51 67 31-12 51-29 51-67V47c-20-4-35-9-51-20Z" fill="#181332" stroke="#a697fc" strokeWidth="2" />
      <path d="M210 44c-12 7-23 11-36 14v25c0 27 13 40 36 50 23-10 36-23 36-50V58c-13-3-24-7-36-14Z" stroke="#6855b8" />
      <path className="auth-shield-check" d="m194 87 11 11 22-24" stroke="#c1b4ff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="92" cy="86" r="4" fill="#a697fc" /><circle cx="328" cy="86" r="4" fill="#a697fc" />
    </svg>
  )
}

export async function AccountPage({ mode, callbackFailed, next, sessionExpired }: { mode: Screen; callbackFailed?: boolean; next?: string; sessionExpired?: boolean }) {
  const t = await getTranslations()
  const info = content[mode]
  const terminal = mode === "check-email" || mode === "password-reset-success"
  const available = Boolean(authConfig())
  const user = mode === "reset-password" ? await currentUser() : null
  const resetAllowed = mode !== "reset-password" || Boolean(user && await recoveryAllowed(user.id))
  return (
    <div className="auth-page">
      <aside className="auth-brand">
        <div className="auth-brand-inner">
          <div className="auth-brand-signature"><ShieldCheck aria-hidden="true" className="auth-brand-mark" /> JobTrust</div>
          <p className="auth-brand-title">{t("Your career deserves protection.")}</p>
          <p className="auth-brand-description">{t("Identify suspicious job offers, uncover recruitment scams and make informed career decisions with JobTrust.")}</p>
          <ShieldIllustration />
          <ul className="auth-highlights">{highlights.map(([Icon, label]) => <li key={label}><Icon size={17} aria-hidden="true" />{t(label)}</li>)}</ul>
        </div>
      </aside>
      <section className="auth-content" aria-labelledby="auth-heading">
        <div className="auth-content-inner">
          {terminal && <MailCheck aria-hidden="true" className="mb-5 size-9 text-primary" />}
          <h1 id="auth-heading">{t(info.title)}</h1>
          <p className="auth-description">{t(info.description)}</p>
          {!available && !terminal && <div className="mt-4"><Notice title={t("Account service is unavailable")}>{t("Connect Supabase to use real account features.")}</Notice></div>}
          {sessionExpired && <div className="mt-4"><Notice>{t("Your session has expired. Sign in again to continue.")}</Notice></div>}
          {!terminal && (resetAllowed ? <AuthForm mode={mode} available={available} callbackFailed={callbackFailed} next={next} /> :
            <div className="mt-4"><EmptyState icon={LockKeyhole} title={t("Recovery session required")} description={t("Request a password reset link and open it in this browser.")} action={<Button asChild><Link href="/forgot-password">{t("Request a reset link")}</Link></Button>} /></div>)}
          {mode === "password-reset-success" ? <Button asChild className="mt-6"><a href={info.href}>{t(info.action)}</a></Button> : <a className="inline-link mt-5 inline-block text-sm" href={info.href}>{t(info.action)}</a>}
          {mode === "login" && callbackFailed && <p className="mt-3 text-sm"><Link className="inline-link" href="/verify-email">{t("Resend verification email")}</Link></p>}
          <nav aria-label={t("Legal")} className="auth-legal"><Link href="/privacy">{t("Privacy Policy")}</Link><Link href="/terms">{t("Terms")}</Link><Link href="/about">{t("About JobTrust")}</Link></nav>
        </div>
      </section>
    </div>
  )
}
