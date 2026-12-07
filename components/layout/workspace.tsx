"use client"

import { useTranslations } from "@/components/layout/language"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Dialog } from "radix-ui"
import { Building2, LayoutDashboard, MailCheck, Menu, PanelLeftClose, PanelLeftOpen, MessageSquareWarning, ScanLine, Settings, Shield, X } from "lucide-react"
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

function WorkspaceLinks({ drawer = false, staff, horizontal }: { drawer?: boolean; staff: boolean; horizontal: boolean }) {
  const t = useTranslations()
  const pathname = usePathname()
  const navigation = horizontal ? [{ heading: "My workspace", links: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    ...(drawer ? [{ href: "/scan", label: "New scan", icon: ScanLine }] : []),
    { href: "/verify", label: "Company verification", icon: Building2 },
    { href: "/recruiter", label: "Recruiter checker", icon: MailCheck },
    { href: "/dashboard#scan-history", label: "Scan history", icon: LayoutDashboard },
    { href: "/reports", label: "Community reports", icon: MessageSquareWarning },
    ...groups[0].links.slice(1),
  ] }] : groups
  const sections = staff ? [...navigation, { heading: "Staff", links: [{ href: "/admin", label: "Moderation", icon: Shield }] }] : navigation

  return sections.map(({ heading, links }) => (
    <div key={heading} className={horizontal && !drawer ? "" : "mb-5"}>
      {(!horizontal || drawer) && <p className="px-2.5 pb-2 text-[13px] font-semibold text-muted-foreground">{t(heading)}</p>}
      <div className={horizontal && !drawer ? "flex flex-wrap gap-1" : "grid gap-1"}>
        {links.map(({ href, label, icon: Icon }) => {
          const link = <Link href={href} className="nav-link flex items-center gap-2.5" aria-current={pathname === href ? "page" : undefined}><Icon size={16} aria-hidden />{t(label)}</Link>
          return drawer ? <Dialog.Close key={href} asChild>{link}</Dialog.Close> : <div key={href}>{link}</div>
        })}
      </div>
    </div>
  ))
}

export function Workspace({ children, staff = false, horizontal = false }: { children: ReactNode; staff?: boolean; horizontal?: boolean }) {
  const t = useTranslations()
  const [collapsed, setCollapsed] = useState(false)
  return (
    <div data-collapsed={collapsed} data-navigation={horizontal ? "horizontal" : undefined} className="container-page page-shell workspace-layout">
      <div>
        <div className="workspace-nav hidden min-[831px]:block">
          <Button className="mb-3" size="icon" type="button" variant="secondary" aria-expanded={!collapsed} aria-controls="workspace-sidebar" aria-label={t(collapsed ? "Show workspace navigation" : "Hide workspace navigation")} onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <PanelLeftOpen aria-hidden /> : <PanelLeftClose aria-hidden />}
          </Button>
          <nav id="workspace-sidebar" hidden={collapsed} aria-label={t("Workspace navigation")}><WorkspaceLinks staff={staff} horizontal={horizontal} /></nav>
        </div>
        <div className="min-[831px]:hidden">
          <Dialog.Root>
            <Dialog.Trigger asChild><Button variant="secondary" type="button"><Menu aria-hidden />{t("Workspace menu")}</Button></Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-[#070f22a6]" />
              <Dialog.Content aria-describedby={undefined} className="fixed left-0 top-0 z-[60] h-dvh w-[min(90vw,330px)] overflow-auto border-r border-border bg-card p-5 shadow-xl data-[state=open]:animate-in data-[state=open]:slide-in-from-left">
                <div className="mb-5 flex items-center justify-between"><Dialog.Title className="text-xl font-extrabold">{t("Workspace")}</Dialog.Title>
                  <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label={t("Close workspace menu")}><X aria-hidden /></Button></Dialog.Close>
                </div>
                <nav aria-label={t("Workspace navigation")}><WorkspaceLinks drawer staff={staff} horizontal={horizontal} /></nav>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  )
}
