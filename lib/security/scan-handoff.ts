import "server-only"

import { cookies } from "next/headers"
import { readScanToken, scanHandoffCookie } from "./scan-token"

export async function pendingScan(userId: string) {
  const token = (await cookies()).get(scanHandoffCookie)?.value
  if (!token) return null
  const claims = readScanToken(token, userId)
  return claims ? { result: claims.result, token } : null
}
