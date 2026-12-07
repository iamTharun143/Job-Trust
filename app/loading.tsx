import { getTranslations } from "@/lib/i18n/server"

export default async function Loading() {
  const t = await getTranslations()
  return (
    <div className="container-page page-shell editorial-skeleton" role="status" aria-label={t("Loading page")}>
      <div className="skeleton-title" />
      <div className="skeleton-copy" />
      <div className="skeleton-sheet" />
    </div>
  )
}
