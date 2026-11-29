import { currentUser } from "@/lib/auth/server"
import { guardRate } from "@/lib/security/rate-limit"
import { acceptsOrigin, failure, readJson, success } from "@/lib/http"
import { lookupDomain } from "@/lib/integrations/verification"
import { verificationSchema } from "@/lib/validation/forms"

export const runtime = "nodejs"

export async function POST(request: Request) {
  const user = await currentUser()
  if (!user) return failure("SESSION_REQUIRED", "Sign in to continue.", 401)
  if (!acceptsOrigin(request)) return failure("ORIGIN_REJECTED", "Open the verifier on this site and try again.", 403)
  const input = verificationSchema.safeParse(await readJson(request, 5_000))
  if (!input.success) return failure("INVALID_DOMAIN", "Enter a valid company website and, if supplied, recruiter email.", 400)
  const limited = await guardRate(request, "verify", user.id)
  if (limited) return limited
  const result = await lookupDomain(input.data)
  if (!result) return failure("INVALID_DOMAIN", "Enter a domain name such as company.example.", 400)
  return success(result)
}
