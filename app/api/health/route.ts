import { groqEnabled } from "@/lib/ai/config"
import { success } from "@/lib/http"
import { rdapEnabled } from "@/lib/integrations/rdap"
import { domainChecksEnabled } from "@/lib/integrations/verification"
import { engineVersion } from "@/lib/risk/engine"

export function GET() {
  const dns = domainChecksEnabled()
  return success({
    status: "ok",
    scanner: { engineVersion, dns, rdap: dns && rdapEnabled(), ai: groqEnabled() },
  })
}
