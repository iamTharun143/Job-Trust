import "server-only"

import { createHmac, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"

const recoveryCookie = "jobtrust_password_recovery"
const lifetime = 10 * 60

function signature(payload: string) {
  const secret = process.env.SCAN_RESULT_SIGNING_SECRET
  return secret && secret.length >= 32 ? createHmac("sha256", secret).update("password-recovery:" + payload).digest() : null
}

export async function allowRecovery(userId: string) {
  const claim = userId + "." + (Date.now() + lifetime * 1000)
  const tag = signature(claim)
  if (!tag) return false
  const store = await cookies()
  store.set(recoveryCookie, claim + "." + tag.toString("base64url"), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: lifetime, path: "/",
  })
  return true
}

export async function recoveryAllowed(userId: string) {
  const value = (await cookies()).get(recoveryCookie)?.value
  if (!value || value.length > 120) return false
  const [subject, expires, encoded, extra] = value.split(".")
  const deadline = Number(expires)
  if (extra || subject !== userId || !encoded || !Number.isSafeInteger(deadline) || deadline <= Date.now()) return false
  const tag = signature(subject + "." + expires)
  const actual = Buffer.from(encoded, "base64url")
  return Boolean(tag && actual.length === tag.length && timingSafeEqual(tag, actual))
}

export async function clearRecovery() {
  const store = await cookies()
  if (store.has(recoveryCookie)) store.delete(recoveryCookie)
}
