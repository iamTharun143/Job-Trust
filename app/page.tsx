import Link from "next/link"
import {
  AlertTriangle, Building2, ClipboardPaste, Eye, FileSearch, Fingerprint, LockKeyhole,
  MailCheck, MessageSquareWarning, ScanLine, ShieldCheck, Timer, Wallet,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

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
  { title: "Do I need an account to scan an offer?", content: "You can scan as a guest. The scanner processes the text to return the result and does not save it to your account or retain your original message." },
  { title: "Does a matching email domain prove the recruiter works there?", content: "A domain match is useful context. DNS and domain comparison cannot check who sent a message, confirm that a mailbox exists or establish employment." },
  { title: "What if I already paid a fee or shared credentials?", content: "Contact your bank or payment provider promptly and preserve the original evidence. The safety guide explains where to report financial cyber fraud in India." },
]

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container-page hero-inner">
          <div className="fade-in">
            <p className="eyebrow">Job &amp; internship safety</p>
            <h1 className="hero-heading">Verify before<br />you <span>apply.</span></h1>
            <p className="hero-copy">Got a job offer that feels off? Check for suspicious fees, rushed decisions and recruiter impersonation before you take the next step.</p>
            <div className="hero-actions mt-7 flex flex-wrap gap-2.5 sm:gap-3">
              <Button asChild size="lg"><Link href="/scan"><ScanLine aria-hidden />Check a job offer</Link></Button>
              <Button asChild size="lg" variant="secondary"><Link href="/scan?example=1">Try a sample</Link></Button>
            </div>
          </div>
          <figure className="console">
            <div className="console-label"><span>Offer assessment</span><span>Fictional example</span></div>
            <div className="console-window">
              <div className="console-window-header">
                <span className="inline-flex min-w-0 items-center gap-2"><FileSearch size={15} className="shrink-0 text-[#9abaff]" aria-hidden />Internship offer assessment</span>
                <span className="shrink-0 rounded-full border border-[#516b97] px-2 py-1 text-[11px] text-[#d5e4ff]">Demo</span>
              </div>
              <div className="console-window-body">
                <div className="console-score">
                  <div className="score-dial" role="img" aria-label="Risk index 50 out of 100"><span aria-hidden>50</span></div>
                  <div>
                    <p className="flex items-center gap-1.5 text-base font-bold text-[#ffd0a6]"><AlertTriangle size={14} aria-hidden />High risk</p>
                    <p className="mt-1 text-xs text-[#c1d2f0]">2 warning signs in the supplied text</p>
                  </div>
                </div>
                <div className="console-findings">
                  <div className="console-finding"><Wallet size={15} aria-hidden /><span>Upfront registration fee requested</span></div>
                  <div className="console-finding"><Timer size={15} aria-hidden /><span>Pressure to act immediately</span></div>
                </div>
              </div>
            </div>
            <figcaption className="console-caption">Illustration of a scan result</figcaption>
          </figure>
        </div>
      </section>

      <div className="assurance">
        <div className="container-page assurance-row">
          <div><LockKeyhole aria-hidden />Private guest scans</div>
          <div><Eye aria-hidden />Evidence you can read</div>
          <div><ShieldCheck aria-hidden />No account required</div>
        </div>
      </div>

      <section className="container-page section-space" aria-labelledby="how-heading">
        <h2 id="how-heading" className="section-title">From offer to informed decision</h2>
        <p className="section-lead">A quick way to spot pressure tactics and know which details to verify for yourself.</p>
        <div className="how-grid">
          {steps.map(({ icon: Icon, title, description }) => (
            <article key={title} className="how-card">
              <span className="icon-tile"><Icon aria-hidden /></span>
              <h3 className="mt-3.5 text-lg font-extrabold">{title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-muted/55" aria-labelledby="tools-heading">
        <div className="container-page section-space grid gap-7 lg:grid-cols-[.76fr_1.24fr]">
          <div>
            <h2 id="tools-heading" className="section-title">Check the details that matter</h2>
            <p className="section-lead">Follow up on a suspicious offer with a domain check, community examples or practical safety guidance.</p>
          </div>
          <div className="tool-grid">
            {tools.map(({ href, icon: Icon, title, description }) => (
              <Link key={href} href={href} className="tool-link">
                <span className="icon-tile"><Icon aria-hidden /></span>
                <div><h3 className="font-bold">{title}</h3><p className="mt-1.5 text-sm leading-5 text-muted-foreground">{description}</p></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page section-space grid gap-6 lg:grid-cols-[.76fr_1.24fr]" aria-labelledby="faq-heading">
        <div><h2 id="faq-heading" className="section-title">Common questions</h2><p className="section-lead">What the checks can tell you and where to turn for help.</p></div>
        <Accordion type="single" collapsible className="divide-y divide-border border-y border-border">
          {questions.map(({ title, content }, index) => (
            <AccordionItem key={title} value={String(index)}>
              <AccordionTrigger>{title}</AccordionTrigger><AccordionContent>{content}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
      <div className="container-page mb-14">
        <section className="home-footer-cta">
          <div><h2 className="text-2xl font-extrabold sm:text-3xl">Have an offer you want to check?</h2><p className="mt-2 max-w-lg text-sm text-[#d5e2f8]">Paste the message to see what deserves a closer look.</p></div>
          <Button asChild variant="inverse" size="lg"><Link href="/scan"><ScanLine aria-hidden />Check a job offer</Link></Button>
        </section>
      </div>
    </>
  )
}
