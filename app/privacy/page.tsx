import { PageIntro } from "@/components/layout/page"
import { currentLocale } from "@/lib/i18n/server"

export const metadata = { title: "Privacy" }

const content = {
  en: {
    title: "Privacy",
    intro: "How JobTrust handles the information you enter.",
    sections: [
      ["Offer screening", "The original offer text is processed for your result and excluded from storage. Unsaved results clear on refresh. Saved results stay in your private account until you delete them."],
      ["Optional AI explanation", "When you opt in, JobTrust shares fixed warning codes and general context flags with Groq. The original offer and personal fields stay within JobTrust. AI explanations are available for the current scan and are excluded from saved history."],
      ["Domain lookups", "A supplied company hostname can be queried in public DNS. If you request a registration date, the supported registry can receive the company’s base domain. JobTrust parses offer URLs locally. The recruiter email is compared by domain."],
      ["Accounts", "Supabase handles account authentication. JobTrust uses session cookies, saves a language preference, and counts recent requests with pseudonymous rate-limit keys."],
      ["Reports", "Reports are private to the submitter and review team. The moderator can publish a de-identified summary. Withdrawing a report removes its public summary. Keep names and sensitive information out of all submissions."],
      ["Deleting your information", "You can delete saved scans or delete your account in Settings. Account deletion removes saved scans, reports and their public summaries. Moderation decisions and reasons can remain with references to deleted records removed."],
    ],
  },
  ta: {
    title: "தனியுரிமை",
    intro: "நீங்கள் உள்ளிடும் தகவல்களை JobTrust எப்படிக் கையாளுகிறது.",
    sections: [
      ["வேலை வாய்ப்பு ஆய்வு", "அசல் வேலை வாய்ப்பு உரை முடிவைத் தருவதற்குப் பயன்படுத்தப்படுகிறது. அது சேமிக்கப்படாது. பக்கத்தை மீண்டும் ஏற்றினால் விருந்தினர் முடிவு அழியும். சேமிக்க உள்நுழைந்தால், தனிப்பட்ட விவரங்கள் நீக்கப்பட்ட முடிவு குறியாக்கப்பட்ட குக்கியில் 20 நிமிடங்கள் வரை இருக்கும். சேமித்த முடிவை நீங்கள் நீக்கும் வரை உங்கள் தனிப்பட்ட கணக்கில் வைத்திருக்கலாம்."],
      ["விருப்பச் செயற்கை நுண்ணறிவு விளக்கம்", "நீங்கள் அனுமதித்தால், JobTrust எச்சரிக்கைக் குறியீடுகளையும் பொதுவான சூழல் தகவல்களையும் Groq சேவைக்கு அனுப்பும். அசல் வேலை வாய்ப்பு உரையும் தனிப்பட்ட விவரங்களும் JobTrust இல் மட்டுமே இருக்கும். விளக்கம் தற்போதைய ஆய்வுக்குக் கிடைக்கும். அது சேமித்த வரலாற்றில் சேராது."],
      ["டொமைன் ஆய்வு", "நிறுவன இணைய முகவரி பொது DNS வழியாக ஆய்வு செய்யப்படலாம். பதிவுத் தேதியைக் கோரினால் ஆதரிக்கப்படும் பதிவுச் சேவைக்கு நிறுவனத்தின் அடிப்படை டொமைன் அனுப்பப்படலாம். வேலை வாய்ப்பு இணைப்பு உள்ளூரில் அலசப்படுகிறது. ஆட்சேர்ப்பாளர் மின்னஞ்சல் டொமைன் அடிப்படையில் ஒப்பிடப்படுகிறது."],
      ["கணக்குகள்", "கணக்கு அங்கீகாரத்தை Supabase கையாளுகிறது. JobTrust அமர்வுக் குக்கிகளைப் பயன்படுத்துகிறது, மொழி விருப்பத்தைச் சேமிக்கிறது, மேலும் மறைபெயர் விசைகள் மூலம் சமீபத்திய கோரிக்கைகளைக் கணக்கிடுகிறது."],
      ["புகார்கள்", "புகார் அளித்தவரும் மதிப்பாய்வுக் குழுவும் மட்டுமே புகாரைப் பார்க்கலாம். மதிப்பாய்வாளர் அடையாளத் தகவல்கள் நீக்கப்பட்ட சுருக்கத்தை வெளியிடலாம். புகாரைத் திரும்பப் பெற்றால் பொது சுருக்கம் நீக்கப்படும்."],
      ["உங்கள் தகவல்களை நீக்குதல்", "சேமித்த ஆய்வுகளை நீக்கலாம். அமைப்புகளில் கணக்கை நீக்கலாம். கணக்கை நீக்கினால் ஆய்வுகள், புகார்கள் மற்றும் அவற்றின் பொது சுருக்கங்கள் நீக்கப்படும். நீக்கப்பட்ட பதிவுகளுக்கான தொடர்புகள் இல்லாமல் மதிப்பாய்வு முடிவுகளும் காரணங்களும் இருக்கலாம்."],
    ],
  },
}

export default async function Page() {
  const copy = content[await currentLocale()]
  return <div className="container-narrow page-shell">
    <PageIntro title={copy.title} description={copy.intro} />
    <div className="panel grid gap-6 p-6 sm:p-8">
      {copy.sections.map(([title, text]) => <section key={title}><h2 className="text-lg font-extrabold">{title}</h2><p className="mt-2 leading-7 text-muted-foreground">{text}</p></section>)}
    </div>
  </div>
}
