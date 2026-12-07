import type { Metadata } from "next"
import "@fontsource-variable/dm-sans"
import "@fontsource/instrument-serif/400.css"
import "@fontsource/instrument-serif/400-italic.css"
import "@fontsource/jetbrains-mono/500.css"
import "./globals.css"
import "./editorial.css"
import { Providers } from "@/components/layout/theme"
import { SiteHeader } from "@/components/layout/site-header"
import { LocaleProvider } from "@/components/layout/language"
import { currentLocale } from "@/lib/i18n/server"
import { translator } from "@/lib/i18n/messages"
import { SiteFooter } from "@/components/layout/site-footer"

export const metadata: Metadata = {
  title: { default: "JobTrust — Verify before you apply", template: "%s | JobTrust" },
  description: "Screen job and internship offers for warning signs before you share your details, pay a fee, or take the next step.",
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await currentLocale()
  const t = translator(locale)
  return (
    <html lang={locale} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <Providers>
          <LocaleProvider locale={locale}>
            <a className="skip-link" href="#main-content">{t("Skip to content")}</a>
            <SiteHeader />
            <main id="main-content" className="flex-1">{children}</main>
            <SiteFooter />
          </LocaleProvider>
        </Providers>
      </body>
    </html>
  )
}
