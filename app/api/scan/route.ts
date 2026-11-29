import type { AiResult } from "@/lib/ai/contracts"
import { prepareEvidence } from "@/lib/ai/evidence"
import { explainWithGroq } from "@/lib/ai/groq"
import { currentLocale } from "@/lib/i18n/server"
import { currentUser } from "@/lib/auth/server"
import { serviceClient } from "@/lib/auth/service"
import { isSampleOffer } from "@/lib/fixtures"
import { guardRate } from "@/lib/security/rate-limit"
import { issueScanToken } from "@/lib/security/scan-token"
import { acceptsOrigin, failure, readJson, success } from "@/lib/http"
import { lookupDomain } from "@/lib/integrations/verification"
import { screenOffer } from "@/lib/risk/engine"
import { scanSchema } from "@/lib/validation/forms"

export const runtime = "nodejs"

export async function POST(request: Request) {
  const user = await currentUser()
  if (!user) return failure("SESSION_REQUIRED", "Sign in to continue.", 401)
  if (!acceptsOrigin(request)) return failure("ORIGIN_REJECTED", "Open the scanner on this site and try again.", 403)
  const input = scanSchema.safeParse(await readJson(request, 96_000))
  if (!input.success) return failure("INVALID_OFFER", "Check the offer and optional details, then try again.", 400)
  const limited = await guardRate(request, "scan", user.id)
  if (limited) return limited
  const now = new Date()
  const { website, recruiterEmail, registrationConsent } = input.data
  const evidence = website ? await lookupDomain({ website, recruiterEmail, registrationConsent }, now) : null
  const result = screenOffer(input.data, evidence ?? undefined, now)
  const saveToken = serviceClient() && !isSampleOffer(input.data) ? issueScanToken(result, user.id) : null
  let ai: AiResult = { status: "not_requested" }
  if (input.data.aiConsent === true) {
    const language = input.data.aiLanguage ?? await currentLocale()
    ai = await explainWithGroq(prepareEvidence(input.data.offer, result, language), request.signal)
  }
  return success({ ...result, ai, saveToken, signedIn: true })
}
