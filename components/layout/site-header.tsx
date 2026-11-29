"use client"

import { LanguageToggle, useTranslations } from "@/components/layout/language"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Dialog } from "radix-ui"
import { Menu, ShieldCheck, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "./theme"

const links = [
  { href: "/scan", label: "Scam scanner" },
  { href: "/verify", label: "Verify a company" },
  { href: "/reports", label: "Community reports" },
  { href: "/dashboard", label: "Dashboard" },
]

const homeLinks = [
  { href: "/about#product", label: "Product" },
  { href: "/about#how-heading", label: "How It Works" },
  { href: "/about#intelligence", label: "Scam Intelligence" },
  { href: "/reports", label: "Community" },
  { href: "/help", label: "Resources" },
]

export function SiteHeader() {
  const t = useTranslations()
  const pathname = usePathname()
  const home = pathname === "/about"
  const auth = ["/login", "/register", "/forgot-password", "/reset-password", "/verify-email", "/check-email", "/password-reset-success"].includes(pathname)
  const navLinks = home ? homeLinks : links
  const current = (href: string) => pathname === href || pathname.startsWith(href + "/") ? "page" : undefined

  return (
    <header className={`site-header sticky top-0 z-40 border-b border-border bg-card${home ? " site-header-midnight" : ""}`}>
      <div className="container-page flex min-h-[70px] items-center justify-between gap-4">
        <Link href="/" className="wordmark inline-flex shrink-0 items-center gap-2.5" aria-label={t("JobTrust home")}>
          <span className="wordmark-mark"><ShieldCheck size={21} strokeWidth={2.1} aria-hidden /></span>
          JobTrust
        </Link>
        {!auth && <nav aria-label={t("Main navigation")} className="site-primary-nav hidden items-center gap-1 xl:flex">
          {navLinks.map(({ href, label }) => <Link key={href} className="nav-link" href={href} aria-current={current(href)}>{t(label)}</Link>)}
        </nav>}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <LanguageToggle />
          <ThemeToggle />
          {home && <Button asChild variant="ghost" className="site-sign-in hidden sm:inline-flex"><Link href="/login">{t("Sign in")}</Link></Button>}
          {!auth && <>
          <Button asChild className="hidden sm:inline-flex"><Link href="/scan">{t(home ? "Scan for Free" : "Scan an offer")}</Link></Button>
          <Dialog.Root>
            <Dialog.Trigger asChild>
              <Button variant="secondary" size="icon" className="site-nav-trigger xl:hidden" aria-label={t("Open navigation")}><Menu aria-hidden /></Button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-[#070f22a6] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
              <Dialog.Content aria-describedby={undefined} className="fixed right-0 top-0 z-[60] h-dvh w-[min(91vw,360px)] overflow-auto border-l border-border border-t-2 border-t-primary bg-card p-5 shadow-xl data-[state=open]:animate-in data-[state=open]:slide-in-from-right">
                <div className="mb-5 flex items-center justify-between">
                  <Dialog.Title className="wordmark">{t("JobTrust menu")}</Dialog.Title>
                  <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label={t("Close navigation")}><X aria-hidden /></Button></Dialog.Close>
                </div>
                <nav aria-label={t("Mobile navigation")} className="grid gap-1">
                  {[...navLinks, ...(home ? [{href: "/scan", label: "Scan for Free"}, {href: "/dashboard", label: "Dashboard"}] : []), {href: "/recruiter", label: "Recruiter checker"}, ...(!home ? [{href: "/help", label: "Safety guide"}] : []), ...(home ? [{href: "/login", label: "Sign in"}] : [{href: "/settings", label: "Settings"}])].map(({ href, label }) =>
                    <Dialog.Close key={href} asChild><Link href={href} className="nav-link flex min-h-11 items-center" aria-current={current(href)}>{t(label)}</Link></Dialog.Close>
                  )}
                </nav>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
          </>}
        </div>
      </div>
    </header>
  )
}
