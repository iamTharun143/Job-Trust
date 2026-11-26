import { success } from "@/lib/http"

export function GET() {
  return success({ status: "ok" })
}
