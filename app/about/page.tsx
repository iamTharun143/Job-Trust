import { getTranslations } from "@/lib/i18n/server"
import Link from "next/link"
import {
  ArrowUpRight, Building2, ClipboardPaste, Eye, FileSearch, Fingerprint, LockKeyhole,
  MailCheck, MessageSquareWarning, ScanLine, ShieldCheck, Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

import { ProductPreview } from "@/components/layout/product-preview"

const steps = [
  { icon: ClipboardPaste, title: "Paste the offer", description: "Use the text from a job posting, internship email or recruiter message. Add a company domain if you have one." },
  { icon: FileSearch, title: "Review the evidence", description: "See the warning signs the scanner found, why each one matters, and which checks could be performed." },
  { icon: ShieldCheck, title: "Decide what to do next", description: "Use the checklist to verify the vacancy independently before responding, paying or sharing personal information." },
]

const tools = [
  { href: "/verify", icon: Building2, title: "Company verification", description: "Check the public DNS records for a claimed company website." },
  { href: "/recruiter", icon: MailCheck, title: "Recruiter checker", description: "Compare a recruiter email domain with the company’s domain." },
  { href: "/reports", icon: MessageSquareWarning, title: "Community reports", description: "Browse de-identified summaries and learn how to report an offer." },
  { href: "/help", icon: Fingerprint, title: "Job safety guide", description: "Know what to verify and what to do if you have already shared money or information." },
]

const questions = [
  { title: "Can JobTrust tell me whether an offer is real?", content: "JobTrust can point out warning signs in the information you provide. Confirm the vacancy through the company’s official careers page or a contact you find independently." },
  { title: "Do I need an account to scan an offer?", content: "Sign in with a confirmed email to scan an offer. Your original message is never stored, and saving the result is optional." },
  { title: "Does a matching email domain prove the recruiter works there?", content: "A domain match is useful context. DNS and domain comparison cannot check who sent a message, confirm that a mailbox exists or establish employment." },
  { title: "What if I already paid a fee or shared credentials?", content: "Contact your bank or payment provider promptly and preserve the original evidence. The safety guide explains where to report financial cyber fraud in India." },
]

export default async function Home() {
  const t = await getTranslations()
  return (
    <>
      <section className="midnight-hero">
        <div className="container-page">
          <div className="midnight-copy">
            <p className="eyebrow">{t("Job & internship safety")}</p>
            <h1>{t("Verify before you apply.")}</h1>
            <p className="midnight-tagline">{t("Detect scams. Protect your career.")}</p>
            <p className="midnight-description">{t("Analyze suspicious job offers, verify recruiter information and identify employment scam warning signs before taking your next career step.")}</p>
            <div className="midnight-actions">
              <Button asChild size="lg"><a href="/scan"><ScanLine aria-hidden />{t("Scan a Job Offer")}</a></Button>
              <Button asChild size="lg" variant="secondary"><Link href="#product">{t("Explore JobTrust")}</Link></Button>
            </div>
          </div>
          <ProductPreview />
        </div>
      </section>

      <div className="assurance">
        <div className="container-page assurance-row">
          <div><LockKeyhole aria-hidden />{t("Private scans")}</div>
          <div><Eye aria-hidden />{t("Evidence you can read")}</div>
          <div><ShieldCheck aria-hidden />{t("No account required")}</div>
        </div>
      </div>

      <section className="container-page section-space" aria-labelledby="how-heading">
        <h2 id="how-heading" className="section-title">{t("From offer to informed decision")}</h2>
        <p className="section-lead">{t("A quick way to spot pressure tactics and know which details to verify for yourself.")}</p>
        <div className="how-grid">
          {steps.map(({ icon: Icon, title, description }) => (
            <article key={title} className="how-card">
              <span className="icon-tile"><Icon aria-hidden /></span>
              <h3 className="mt-3.5 text-lg font-extrabold">{t(title)}</h3>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{t(description)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-muted/55" aria-labelledby="tools-heading">
        <div className="container-page section-space grid gap-7 lg:grid-cols-[.76fr_1.24fr]">
          <div>
            <h2 id="tools-heading" className="section-title">{t("Check the details that matter")}</h2>
            <p className="section-lead">{t("Follow up on a suspicious offer with a domain check, community examples or practical safety guidance.")}</p>
          </div>
          <div className="tool-grid">
            {tools.map(({ href, icon: Icon, title, description }) => (
              <Link key={href} href={href} className="tool-link">
                <span className="icon-tile"><Icon aria-hidden /></span>
                <div><h3 className="font-bold">{t(title)}</h3><p className="mt-1.5 text-sm leading-5 text-muted-foreground">{t(description)}</p></div>
                <ArrowUpRight size={17} aria-hidden />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="intelligence" className="container-page section-space intelligence-band" aria-labelledby="intelligence-heading">
        <div>
          <span className="icon-tile"><Sparkles aria-hidden /></span>
          <h2 id="intelligence-heading" className="section-title mt-4">{t("Scam Intelligence")}</h2>
          <p className="section-lead">{t("Look for requests to pay fees, share credentials or respond before you can verify an offer.")}</p>
        </div>
        <div className="intelligence-list">
          <section><h3>{t("AI-powered analysis")}</h3><p>{t("With your permission, Groq explains flagged patterns using limited scan signals.")}</p></section>
          <section><h3>{t("Privacy and security")}</h3><p>{t("Original offer text is excluded from saved scan history.")}</p><Link href="/privacy" className="inline-link">{t("Read the privacy notice")}</Link></section>
        </div>
      </section>

      <section className="container-page section-space grid gap-6 lg:grid-cols-[.76fr_1.24fr]" aria-labelledby="faq-heading">
        <div><h2 id="faq-heading" className="section-title">{t("Common questions")}</h2><p className="section-lead">{t("What the checks can tell you and where to turn for help.")}</p></div>
        <Accordion type="single" collapsible className="divide-y divide-border border-y border-border">
          {questions.map(({ title, content }, index) => (
            <AccordionItem key={title} value={String(index)}>
              <AccordionTrigger>{t(title)}</AccordionTrigger><AccordionContent>{t(content)}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
      <div className="container-page mb-14">
        <section className="home-footer-cta">
          <div><h2 className="text-2xl font-extrabold sm:text-3xl">{t("Have an offer you want to check?")}</h2><p className="mt-2 max-w-lg text-sm text-[#d5e2f8]">{t("Paste the message to see what deserves a closer look.")}</p></div>
          <Button asChild variant="inverse" size="lg"><Link href="/scan"><ScanLine aria-hidden />{t("Check a job offer")}</Link></Button>
        </section>
      </div>
    </>
  )
}
