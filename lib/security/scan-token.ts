import "server-only"

import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from "node:crypto"
import { brotliCompressSync, brotliDecompressSync, constants } from "node:zlib"
import type { ScanResult } from "@/lib/risk/types"

const lifetime = 20 * 60 * 1000
const prefix = "jobtrust-scan-v1"
export const maxScanTokenLength = 3_800
export const scanHandoffCookie = "jobtrust_pending_scan"
export const scanHandoffMaxAge = lifetime / 1000
type Claims = { id: string; expires: number; userId: string | null; result: ScanResult }

function signingKey() {
  const secret = process.env.SCAN_RESULT_SIGNING_SECRET
  return secret && secret.length >= 32 ? createHash("sha256").update(prefix).update(secret).digest() : null
}

export function issueScanToken(result: ScanResult, userId?: string, now = Date.now()) {
  const key = signingKey()
  if (!key) return null
  const claims: Claims = {
    id: randomUUID(), expires: now + lifetime, userId: userId ?? null,
    result: {
      ...result,
      findings: result.findings.map((finding) =>
        ["email-domain-mismatch", "personal-recruiter-email"].includes(finding.id)
          ? { ...finding, evidence: "Domain comparison from the original scan." }
          : finding,
      ),
    },
  }
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", key, iv)
  const ciphertext = Buffer.concat([cipher.update(brotliCompressSync(JSON.stringify(claims), { params: { [constants.BROTLI_PARAM_QUALITY]: 3 } })), cipher.final()])
  const token = Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString("base64url")
  return token.length <= maxScanTokenLength ? token : null
}

export function readScanToken(token: string, userId: string, now = Date.now()): Claims | null {
  const key = signingKey()
  if (!key || token.length > maxScanTokenLength || !/^[A-Za-z0-9_-]+$/.test(token)) return null
  const value = Buffer.from(token, "base64url")
  if (value.length <= 28 || value.toString("base64url") !== token) return null

  try {
    const decipher = createDecipheriv("aes-256-gcm", key, value.subarray(0, 12))
    decipher.setAuthTag(value.subarray(12, 28))
    const compressed = Buffer.concat([decipher.update(value.subarray(28)), decipher.final()])
    const json = brotliDecompressSync(compressed, { maxOutputLength: 32_000 }).toString("utf8")
    const claims: Claims = JSON.parse(json)
    if (claims.expires <= now || (claims.userId && claims.userId !== userId)) return null
    return claims
  } catch {
    return null
  }
}
