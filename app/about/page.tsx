import { getTranslations } from "@/lib/i18n/server"
import Link from "next/link"
import {
  ArrowRight, ArrowUpRight, Building2, Fingerprint, MailCheck, MessageSquareWarning, ScanLine,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

import { Credential } from "@/components/editorial/credential"
import { Opening } from "@/components/editorial/opening"
import { ProductPreview } from "@/components/layout/product-preview"

const steps = [
  { title: "Paste the offer", description: "Use the text from a job posting, internship email or recruiter message. Add a company domain if you have one." },
  { title: "Review the evidence", description: "See the warning signs the scanner found, why each one matters, and which checks could be performed." },
  { title: "Decide what to do next", description: "Use the checklist to verify the vacancy independently before responding, paying or sharing personal information." },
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
    <div className="editorial-home">
      <section className="container-page editorial-hero">
        <Opening
          title={t("Verify before you apply.")}
          description={t("Check job offers and recruiter messages for warning signs before you share personal details or pay a fee.")}
          actions={<>
            <Button asChild size="lg"><a href="/scan">{t("Scan a Job Offer")}<ArrowUpRight aria-hidden /></a></Button>
            <Link className="editorial-text-link" href="#product">{t("See how a scan works")}<ArrowRight size={16} aria-hidden /></Link>
          </>}
          note={t("A confirmed email is required to scan.")}
        />
        <Credential />
      </section>

      <section id="product" className="editorial-example" aria-labelledby="example-heading">
        <div className="container-page editorial-split">
          <div className="editorial-sticky">
            <h2 id="example-heading" className="editorial-title">{t("What a scan can show")}</h2>
            <p>{t("See the evidence behind a warning and decide what to verify next.")}</p>
          </div>
          <ProductPreview />
        </div>
      </section>

      <section className="container-page editorial-section editorial-split" aria-labelledby="how-heading">
        <div>
          <h2 id="how-heading" className="editorial-title">{t("From offer to informed decision")}</h2>
          <p>{t("A quick way to spot pressure tactics and know which details to verify for yourself.")}</p>
        </div>
        <ol className="editorial-ledger">
          {steps.map(({ title, description }, index) => (
            <li key={title}>
              <span aria-hidden className="editorial-step">{String(index + 1).padStart(2, "0")}</span>
              <div><h3>{t(title)}</h3><p>{t(description)}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="editorial-tools" aria-labelledby="tools-heading">
        <div className="container-page editorial-section editorial-split">
          <div>
            <h2 id="tools-heading" className="editorial-title">{t("Check the details that matter")}</h2>
            <p>{t("Follow up on a suspicious offer with a domain check, community examples or practical safety guidance.")}</p>
          </div>
          <ul className="editorial-directory">
            {tools.map(({ href, icon: Icon, title, description }) => (
              <li key={href}>
                <Link href={href}>
                  <Icon size={19} aria-hidden />
                  <div><h3>{t(title)}</h3><p>{t(description)}</p></div>
                  <ArrowUpRight size={16} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="intelligence" className="container-page editorial-section editorial-split" aria-labelledby="intelligence-heading">
        <div>
          <h2 id="intelligence-heading" className="editorial-title">{t("Scam Intelligence")}</h2>
          <p>{t("Look for requests to pay fees, share credentials or respond before you can verify an offer.")}</p>
        </div>
        <div className="editorial-details">
          <section><h3>{t("AI-powered analysis")}</h3><p>{t("With your permission, Groq explains flagged patterns using limited scan signals.")}</p></section>
          <section><h3>{t("Privacy and security")}</h3><p>{t("Original offer text is excluded from saved scan history.")}</p><Link href="/privacy" className="inline-link">{t("Read the privacy notice")}</Link></section>
        </div>
      </section>

      <section className="container-page editorial-section editorial-split editorial-faq" aria-labelledby="faq-heading">
        <div><h2 id="faq-heading" className="editorial-title">{t("Common questions")}</h2><p>{t("What the checks can tell you and where to turn for help.")}</p></div>
        <Accordion type="single" collapsible className="divide-y divide-border border-y border-border">
          {questions.map(({ title, content }, index) => (
            <AccordionItem key={title} value={String(index)}>
              <AccordionTrigger>{t(title)}</AccordionTrigger><AccordionContent>{t(content)}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="editorial-close">
        <div className="container-page">
          <h2 className="editorial-title">{t("Have an offer you want to check?")}</h2>
          <Button asChild size="lg"><Link href="/scan"><ScanLine aria-hidden />{t("Check a job offer")}</Link></Button>
        </div>
      </section>
    </div>
  )
}
