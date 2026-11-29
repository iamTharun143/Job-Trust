import "server-only"

export function normalizeOffer(text: string) {
  return text.normalize("NFKC")
    .replace(/[\u200B-\u200D\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/gu, "")
    .replace(/[’‘]/gu, "'")
    .replace(/[ \t\f\v\u00a0]+/gu, " ")
    .trim()
}

export function ruleExcerpt(cues: readonly (string | undefined)[]) {
  // Only predefined rule captures are returned. Ignore the prose between them.
  return cues.filter(Boolean).join(" … ").replace(/\p{Nd}{4,}/gu, "[number removed]")
}
