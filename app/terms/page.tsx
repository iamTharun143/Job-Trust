import Link from "next/link"
import { PageIntro } from "@/components/layout/page"
import { currentLocale } from "@/lib/i18n/server"

export const metadata = { title: "Terms" }

const content = {
  en: {
    title: "Terms of use", intro: "How to use JobTrust screening and community reports.",
    sections: [
      ["Screening scope", "JobTrust shows possible warning signs in job and internship offers. Confirm the vacancy and recruiter through official contacts you find independently. The risk index is a heuristic."],
      ["Responsible use", "Share only information needed to understand the offer. Keep personal and financial details private. Community summaries describe reported experiences. Check the facts before taking action."],
    ],
    link: "Find official reporting options in the job safety guide",
  },
  ta: {
    title: "பயன்பாட்டு விதிமுறைகள்", intro: "JobTrust ஆய்வுகளையும் சமூகப் புகார்களையும் பயன்படுத்தும் முறை.",
    sections: [
      ["ஆய்வின் வரம்பு", "வேலை மற்றும் பயிற்சி வாய்ப்புகளில் இருக்கக்கூடிய எச்சரிக்கை அறிகுறிகளை JobTrust காட்டுகிறது. நீங்களே கண்டறிந்த அதிகாரப்பூர்வ தொடர்பு வழியாக காலியிடத்தையும் ஆட்சேர்ப்பாளரையும் உறுதிசெய்யுங்கள். அபாயக் குறியீடு முன்வரையறுக்கப்பட்ட விதிகளைப் பின்பற்றுகிறது."],
      ["பொறுப்பான பயன்பாடு", "வேலை வாய்ப்பைப் புரிந்துகொள்ளத் தேவையான தகவல்களை மட்டுமே பகிருங்கள். தனிப்பட்ட மற்றும் நிதி விவரங்களைப் பாதுகாப்பாக வைத்திருங்கள். சமூக சுருக்கங்கள் புகாரளிக்கப்பட்ட அனுபவங்களைக் கூறுகின்றன. நடவடிக்கை எடுக்கும் முன் உண்மைகளைச் சரிபார்க்கவும்."],
    ],
    link: "அதிகாரப்பூர்வ புகார் வழிகளை வேலைப் பாதுகாப்பு வழிகாட்டியில் காணுங்கள்",
  },
}

export default async function Page() {
  const copy = content[await currentLocale()]
  return (
    <div className="container-narrow page-shell">
      <PageIntro title={copy.title} description={copy.intro} />
      <div className="panel grid gap-6 p-6 sm:p-8">
        {copy.sections.map(([title, text]) => <section key={title}><h2 className="text-lg font-extrabold">{title}</h2><p className="mt-2 leading-7 text-muted-foreground">{text}</p></section>)}
        <Link className="inline-link" href="/help">{copy.link}</Link>
      </div>
    </div>
  )
}
