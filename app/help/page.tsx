import Link from "next/link"
import { Building2, LockKeyhole, Wallet } from "lucide-react"
import { PageIntro, Notice } from "@/components/layout/page"
import { Button } from "@/components/ui/button"

export const metadata = { title: "Job safety guide" }

const guidance = [
  { icon: Wallet, title: "Keep fees and deposits out of hiring", text: "Pause if someone asks for a registration fee, equipment payment or refundable deposit to secure an offer. Confirm the process with the company independently." },
  { icon: LockKeyhole, title: "Keep credentials private", text: "Never share your OTP, password or UPI PIN with someone who claims to be a recruiter. Verify the hiring process before sharing identity or banking documents." },
  { icon: Building2, title: "Find the vacancy yourself", text: "Use the company’s careers page and a known contact number or email. Ask them directly about the job reference and the recruiter." },
]

export default function Page() {
  return (
    <div className="container-narrow page-shell">
      <PageIntro eyebrow="Safety resources" title="Job safety guide" description="Steps you can take before accepting an offer or after a suspicious request." action={<Button asChild variant="secondary"><a href="#tamil" lang="ta">தமிழ்</a></Button>} />
      <div className="grid gap-3">
        {guidance.map(({ icon: Icon, title, text }) => <section className="panel flex gap-3 p-5" key={title}>
          <span className="icon-tile"><Icon aria-hidden /></span>
          <div><h2 className="text-lg font-extrabold">{title}</h2><p className="mt-1.5 text-sm leading-6 text-muted-foreground">{text}</p></div>
        </section>)}
        <Notice title="If money has already been transferred" tone="warn">
          Contact your bank or payment service promptly and keep your transaction details and messages. In India, call <a className="inline-link" href="tel:1930">1930</a> for financial cyber fraud or report it to the <a className="inline-link" href="https://cybercrime.gov.in/">National Cyber Crime Reporting Portal</a>. Check the portal for current guidance.
        </Notice>
        <section className="panel scroll-mt-24 p-5" id="tamil" lang="ta">
          <h2 className="text-xl font-extrabold">வேலைவாய்ப்புப் பாதுகாப்பு</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
            <li>வேலை பெற பதிவு, பயிற்சி அல்லது வைப்புத் தொகை செலுத்த வேண்டாம்.</li>
            <li>OTP, UPI PIN அல்லது கடவுச்சொல்லை யாரிடமும் பகிர வேண்டாம்.</li>
            <li>நிறுவனத்தின் அதிகாரப்பூர்வ வேலைவாய்ப்புப் பக்கத்தில் காலியிடத்தைச் சரிபார்க்கவும்.</li>
            <li>பணம் அனுப்பியிருந்தால் உடனடியாக வங்கியைத் தொடர்புகொள்ளுங்கள். இந்தியாவில் நிதி இணைய மோசடியைப் புகாரளிக்க <a className="inline-link" href="tel:1930">1930</a> எண்ணை அழைக்கலாம்.</li>
          </ul>
        </section>
        <div><Button asChild><Link href="/scan">Check a job offer</Link></Button></div>
      </div>
    </div>
  )
}
