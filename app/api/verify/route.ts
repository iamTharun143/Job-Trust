import { acceptsOrigin, failure, readJson, success } from "@/lib/http"
import { lookupDomain } from "@/lib/integrations/dns"
import { verificationSchema } from "@/lib/validation/forms"

export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!acceptsOrigin(request)) return failure("ORIGIN_REJECTED", "Open the verifier on this site and try again.", 403)
  const input = verificationSchema.safeParse(await readJson(request, 3000))
  if (!input.success) return failure("INVALID_DOMAIN", "Enter a valid company website and, if supplied, recruiter email.", 400)
  const result = await lookupDomain(input.data)
  if (!result) return failure("UNSUPPORTED_HOST", "Enter a domain name such as company.example.", 400)
  return success(result)
}
