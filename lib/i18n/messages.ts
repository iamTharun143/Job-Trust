import editorial from "./editorial.ta"
import authFirst from "./auth-first.ta"
import ai from "./ai.ta"
import journey from "./journey.ta"
import account from "./account.ta"
import findings from "./findings.ta"
import workspace from "./workspace.ta"
import midnight from "./midnight.ta"

export type Locale = "en" | "ta"
const tamil: Record<string, string> = { ...journey, ...account, ...findings, ...workspace, ...ai, ...midnight, ...authFirst, ...editorial }

export function translator(locale: Locale) {
  return (text: string) => locale === "ta" && Object.hasOwn(tamil, text) ? tamil[text] : text
}
