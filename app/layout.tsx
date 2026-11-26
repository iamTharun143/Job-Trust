import type { Metadata } from "next"
import "@fontsource-variable/manrope"
import "@fontsource-variable/inter"
import "@fontsource/ibm-plex-mono/500.css"
import "./globals.css"
import { Providers } from "@/components/layout/theme"
import { SiteHeader } from "@/components/layout/site-header"
import { SiteFooter } from "@/components/layout/site-footer"

export const metadata: Metadata = {
  title: { default: "JobTrust — Verify before you apply", template: "%s | JobTrust" },
  description: "Screen job and internship offers for warning signs before you share your details, pay a fee, or take the next step.",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <Providers>
          <a className="skip-link" href="#main-content">Skip to content</a>
          <SiteHeader />
          <main id="main-content" className="flex-1">{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  )
}
