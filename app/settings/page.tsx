import Link from "next/link"
import { serviceClient } from "@/lib/auth/service"
import { DeleteAccount } from "@/components/settings/delete-account"
import { LanguageToggle } from "@/components/layout/language"
import { getTranslations } from "@/lib/i18n/server"
import { protectedAccount } from "@/lib/auth/server"
import { Button } from "@/components/ui/button"
import { PageIntro } from "@/components/layout/page"
import { Workspace } from "@/components/layout/workspace"
import { SignOutButton, ThemeSettings } from "@/components/settings/preferences"

export const dynamic = "force-dynamic"
export const metadata = { title: "Settings" }
export default async function Page() {
  const t = await getTranslations()
  const { user } = await protectedAccount("/settings")
  return (
    <Workspace>
      <PageIntro eyebrow={t("My workspace")} title={t("Settings")} description={t("Manage appearance, account access and privacy information.")} />
      <div className="grid min-w-0 gap-4 min-[1200px]:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section id="theme" className="panel p-5 sm:p-6"><ThemeSettings /></section>
        <section id="language" className="panel flex flex-wrap items-start justify-between gap-3 p-5 sm:p-6"><h2 className="text-xl font-extrabold">{t("Language")}</h2><LanguageToggle /></section>
        <div className="grid min-w-0 gap-4 min-[1200px]:col-span-2">
            <section id="account" className="panel p-5 sm:p-6">
              <h2 className="text-xl font-extrabold">{t("Account")}</h2>
              <p className="mt-1 break-all text-sm text-muted-foreground">{user.email}</p>
              <div className="mt-4 flex flex-wrap gap-2"><SignOutButton /><Button asChild variant="secondary"><Link href="/forgot-password">{t("Reset password")}</Link></Button></div>
            </section>
          {serviceClient() && <DeleteAccount />}
        </div>
        <section className="panel min-[1200px]:col-span-2 p-5 sm:p-6">
          <h2 className="text-xl font-extrabold">{t("Privacy")}</h2>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{t("Your original offer text is used to return the scan result and is excluded from stored history.")}</p>
          <Link href="/privacy" className="inline-link mt-3 inline-block text-sm">{t("Read the privacy notice")}</Link>
        </section>
      </div>
    </Workspace>
  )
}
