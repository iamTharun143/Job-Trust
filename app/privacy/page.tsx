import { PageIntro } from "@/components/layout/page"

export const metadata = { title: "Privacy" }

const sections = [
  { title: "Offer screening", text: "The scanner uses the text you submit to generate a result. JobTrust keeps guest results in the current page session and does not save original offers. Remove names, personal contact details, identity numbers and payment information before sharing an example." },
  { title: "Domain lookups", text: "In local development, the company verifier can query public DNS records for the domain you enter. The recruiter checker uses the domain portion of the email and does not contact the recruiter." },
  { title: "Account information", text: "When configured, Supabase handles account email and password authentication. The website uses cookies for the account session. Your appearance preference is saved in this browser." },
  { title: "Community reports", text: "This phase includes a fictional report form for local preview. It sends and stores no report. Live report handling and the process for deleting account data will be documented when those services are available." },
]

export default function Page() {
  return <div className="container-narrow page-shell">
    <PageIntro title="Privacy" description="How this version of JobTrust handles what you enter." />
    <div className="panel grid gap-6 p-6 sm:p-8">
      {sections.map(({ title, text }) => <section key={title}><h2 className="text-lg font-extrabold">{title}</h2><p className="mt-2 leading-7 text-muted-foreground">{text}</p></section>)}
    </div>
  </div>
}
