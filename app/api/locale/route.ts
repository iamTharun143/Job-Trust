import { z } from "zod"
import { accountContext } from "@/lib/auth/server"
import { acceptsOrigin, failure, readJson, success } from "@/lib/http"
import { setLocaleCookie } from "@/lib/i18n/server"

const schema = z.object({ locale: z.enum(["en", "ta"]) })

export async function PATCH(request: Request) {
  if (!acceptsOrigin(request)) return failure("ORIGIN_REJECTED", "Open JobTrust and try again.", 403)
  const input = schema.safeParse(await readJson(request, 256))
  if (!input.success) return failure("INVALID_LOCALE", "Choose English or Tamil.", 400)
  const account = await accountContext()
  if (account) {
    const { error } = await account.client.from("profiles").update({ locale: input.data.locale }).eq("user_id", account.user.id)
    if (error) return failure("LANGUAGE_UNAVAILABLE", "Language could not be changed. Try again.", 503)
  }
  await setLocaleCookie(input.data.locale)
  return success(input.data)
}
