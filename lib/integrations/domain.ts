import { getDomain, parse } from "tldts"

export function normalizeWebsite(value: string) {
  const head = value.match(/^(?:(?:https?|hxxps?):\/\/)?[^/?#]+/iu)?.[0]
  if (!head) return value
  return head
    .replace(/^hxxp(s?):/iu, "http$1:")
    .replace(/\[\s*(?:\.|dot)\s*\]|\(\s*dot\s*\)|[。．｡]/giu, ".") + value.slice(head.length)
}

export function hostFromWebsite(value?: string) {
  if (!value) return null
  const normalized = normalizeWebsite(value)
  const authority = normalized.match(/^(?:https?:\/\/)?([^/?#]+)(?:[/?#]|$)/iu)?.[1]
  if (!authority || /[:@%\\\s]/u.test(authority) || /[\s\\\p{Cc}\p{Cf}]/u.test(normalized)) return null
  try {
    const url = new URL(/^https?:\/\//iu.test(normalized) ? normalized : "https://" + normalized)
    const host = url.hostname.toLowerCase().replace(/\.$/, "")
    const labels = host.split(".")
    if (host.length > 253 || labels.length < 2) return null
    if (labels.some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/u.test(label))) return null
    return parse(host).isIp || /^\d+$/u.test(labels.at(-1) ?? "") ? null : host
  } catch {
    return null
  }
}

export function domainFromEmail(email?: string) {
  if (!email?.includes("@")) return null
  const domain = email.slice(email.lastIndexOf("@") + 1)
  return /[/:?#]/u.test(domain) ? null : hostFromWebsite(domain)
}

export function registrableDomain(host: string) {
  return getDomain(host, { allowPrivateDomains: true })
}

const reservedDomains = new Set(["example.com", "example.net", "example.org", "invalid", "localhost", "test"])

export function isPublicHost(host: string) {
  const parsed = parse(host)
  return hostFromWebsite(host) === host && parsed.isIcann === true &&
    Boolean(parsed.domain) && !reservedDomains.has(parsed.domain ?? "")
}

export const commonMailProviders = new Set(["gmail.com", "outlook.com", "hotmail.com", "yahoo.com", "icloud.com", "proton.me", "protonmail.com"])
