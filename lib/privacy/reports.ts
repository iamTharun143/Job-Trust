import "server-only"

import { normalizeOffer } from "./text"

const sensitivePatterns: readonly [RegExp, string][] = [
  [/\b(?:https?:\/\/|hxxps?:\/\/|www\.)[^\s<>()]+/giu, "[link removed]"],
  [/[\p{L}\p{N}.+_%'-]+\s*(?:@|\[\s*at\s*\]|\(\s*at\s*\))\s*[\p{L}\p{N}.-]+(?:\s*(?:\.|\[\s*dot\s*\]|\(\s*dot\s*\))\s*[\p{L}]{2,})/giu, "[contact removed]"],
  [/\b[A-Z]{5}[0-9]{4}[A-Z]\b/giu, "[ID removed]"],
  [/\b(?:otp|upi\s*pin|pin|password|passcode|token|api.key|verification code)(?:\s*[:=]\s*[^\s,;]+|\s+\p{Nd}{4,8}\b)/giu, "[credential removed]"],
  [/(?:\+?\p{Nd}[\p{Nd}\s().-]{4,}\p{Nd})/gu, "[number removed]"],
  [/\b[a-z0-9][a-z0-9.-]*\.(?:com|org|net|in|io|co|edu|gov|info|me|biz|example)\b/giu, "[domain removed]"],
]

export function redactReport(text: string) {
  return sensitivePatterns.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), normalizeOffer(text))
}
