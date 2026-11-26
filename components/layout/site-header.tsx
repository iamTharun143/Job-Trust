"use client"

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

export function SiteHeader() {
  const pathname = usePathname()
  const current = (href: string) => pathname === href || pathname.startsWith(href + "/") ? "page" : undefined

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card">
      <div className="container-page flex min-h-[70px] items-center justify-between gap-4">
        <Link href="/" className="wordmark inline-flex shrink-0 items-center gap-2.5" aria-label="JobTrust home">
          <span className="wordmark-mark"><ShieldCheck size={21} strokeWidth={2.1} aria-hidden /></span>
          JobTrust
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {links.map(({ href, label }) => <Link key={href} className="nav-link" href={href} aria-current={current(href)}>{label}</Link>)}
        </nav>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Button asChild variant="ghost" className="hidden lg:inline-flex"><Link href="/login">Sign in</Link></Button>
          <Button asChild className="hidden sm:inline-flex"><Link href="/scan">Scan an offer</Link></Button>
          <Dialog.Root>
            <Dialog.Trigger asChild>
              <Button variant="secondary" size="icon" className="lg:hidden" aria-label="Open navigation"><Menu aria-hidden /></Button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-[#070f22a6] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
              <Dialog.Content aria-describedby={undefined} className="fixed right-0 top-0 z-[60] h-dvh w-[min(91vw,360px)] overflow-auto border-l border-border bg-card p-5 shadow-xl data-[state=open]:animate-in data-[state=open]:slide-in-from-right">
                <div className="mb-5 flex items-center justify-between">
                  <Dialog.Title className="wordmark">JobTrust menu</Dialog.Title>
                  <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Close navigation"><X aria-hidden /></Button></Dialog.Close>
                </div>
                <nav aria-label="Mobile navigation" className="grid gap-1">
                  {[...links, {href: "/recruiter", label: "Recruiter checker"}, {href: "/help", label: "Safety guide"}, {href: "/settings", label: "Settings"}, {href: "/login", label: "Sign in"}].map(({ href, label }) =>
                    <Dialog.Close key={href} asChild><Link href={href} className="nav-link" aria-current={current(href)}>{label}</Link></Dialog.Close>
                  )}
                </nav>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  )
}
