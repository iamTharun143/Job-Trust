import { failure, readJson, success } from "@/lib/http"
import { screenOffer } from "@/lib/risk/engine"
import { scanSchema } from "@/lib/validation/forms"

export async function POST(request: Request) {
  const input = scanSchema.safeParse(await readJson(request, 55_000))
  if (!input.success) return failure("INVALID_OFFER", "Check the offer and optional details, then try again.", 400)
  return success(screenOffer(input.data))
}
