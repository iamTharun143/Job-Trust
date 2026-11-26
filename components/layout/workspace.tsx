"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Dialog } from "radix-ui"
import { Building2, LayoutDashboard, MailCheck, Menu, MessageSquareWarning, ScanLine, Settings, Shield, X } from "lucide-react"
import { Button } from "@/components/ui/button"

const groups = [
  { heading: "My workspace", links: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/reports", label: "My reports", icon: MessageSquareWarning },
    { href: "/settings", label: "Settings", icon: Settings },
  ] },
  { heading: "Tools", links: [
    { href: "/scan", label: "Scam scanner", icon: ScanLine },
    { href: "/verify", label: "Company verification", icon: Building2 },
    { href: "/recruiter", label: "Recruiter checker", icon: MailCheck },
  ] },
]

function WorkspaceLinks({ drawer = false, staff }: { drawer?: boolean; staff: boolean }) {
  const pathname = usePathname()
  const sections = staff ? [...groups, { heading: "Staff", links: [{ href: "/admin", label: "Moderation", icon: Shield }] }] : groups

  return sections.map(({ heading, links }) => (
    <div key={heading} className="mb-5">
      <p className="px-2.5 pb-2 text-[13px] font-semibold text-muted-foreground">{heading}</p>
      <div className="grid gap-1">
        {links.map(({ href, label, icon: Icon }) => {
          const link = <Link href={href} className="nav-link flex items-center gap-2.5" aria-current={pathname === href ? "page" : undefined}><Icon size={16} aria-hidden />{label}</Link>
          return drawer ? <Dialog.Close key={href} asChild>{link}</Dialog.Close> : <div key={href}>{link}</div>
        })}
      </div>
    </div>
  ))
}

export function Workspace({ children, staff = false }: { children: ReactNode; staff?: boolean }) {
  return (
    <div className="container-page page-shell workspace-layout">
      <div>
        <nav className="workspace-nav hidden min-[831px]:block" aria-label="Workspace navigation"><WorkspaceLinks staff={staff} /></nav>
        <div className="min-[831px]:hidden">
          <Dialog.Root>
            <Dialog.Trigger asChild><Button variant="secondary" type="button"><Menu aria-hidden />Workspace menu</Button></Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-[#070f22a6]" />
              <Dialog.Content aria-describedby={undefined} className="fixed left-0 top-0 z-[60] h-dvh w-[min(90vw,330px)] overflow-auto border-r border-border bg-card p-5 shadow-xl data-[state=open]:animate-in data-[state=open]:slide-in-from-left">
                <div className="mb-5 flex items-center justify-between"><Dialog.Title className="text-xl font-extrabold">Workspace</Dialog.Title>
                  <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Close workspace menu"><X aria-hidden /></Button></Dialog.Close>
                </div>
                <nav aria-label="Workspace navigation"><WorkspaceLinks drawer staff={staff} /></nav>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  )
}
