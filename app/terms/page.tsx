import Link from "next/link"
import { PageIntro } from "@/components/layout/page"

export const metadata = { title: "Terms" }

export default function Page() {
  return (
    <div className="container-narrow page-shell">
      <PageIntro title="Terms of use" description="Terms for the current JobTrust development preview." />
      <div className="panel grid gap-6 p-6 sm:p-8">
        <section><h2 className="text-lg font-extrabold">Screening scope</h2><p className="mt-2 leading-7 text-muted-foreground">JobTrust provides indicators that can help you review a job or internship offer. Confirm vacancies and recruiter identities through official channels you find independently.</p></section>
        <section><h2 className="text-lg font-extrabold">Responsible use</h2><p className="mt-2 leading-7 text-muted-foreground">Share only information needed to understand the offer. Keep personal identifiers and financial details private. Do not use a risk score or a community report to make public allegations.</p></section>
        <section><h2 className="text-lg font-extrabold">Urgent help</h2><p className="mt-2 leading-7 text-muted-foreground">If you have transferred money or shared credentials, see the <Link className="inline-link" href="/help">job safety guide</Link> for immediate steps and official reporting resources.</p></section>
      </div>
    </div>
  )
}
