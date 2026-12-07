import { getTranslations } from "@/lib/i18n/server"
import Link from "next/link"

export async function Pagination({ page, total, size, path, filter, label, fragment }: {
  page: number; total: number; size: number; path: string; filter?: Record<string, string>; label: string; fragment?: string
}) {
  const t = await getTranslations()
  const next = page * size < total && page < 1000
  if (page === 1 && !next) return null
  function link(target: number) {
    return path + "?" + new URLSearchParams({ ...filter, page: String(target) }).toString() + (fragment ? "#" + encodeURIComponent(fragment) : "")
  }
  return (
    <nav className="mt-4 flex flex-wrap items-center gap-3 text-sm" aria-label={label}>
      {page > 1 && <Link className="inline-link" href={link(page - 1)}>{t("Previous page")}</Link>}
      <span>{t("Page")} {page}</span>
      {next && <Link className="inline-link" href={link(page + 1)}>{t("Next page")}</Link>}
    </nav>
  )
}
