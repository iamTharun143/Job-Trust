import { getDomain, parse } from "tldts"

export function hostFromWebsite(value?: string) {
  if (!value) return null
  try {
    const url = new URL(/^[a-z]+:\/\//i.test(value) ? value : "https://" + value)
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.port) return null
    const host = url.hostname.toLowerCase().replace(/\.$/, "")
    if (host.length > 253 || !host.includes(".") || !/^[a-z0-9.-]+$/.test(host)) return null
    const labels = host.split(".")
    if (labels.some((label) => !label || label.length > 63 || label.startsWith("-") || label.endsWith("-"))) return null
    return !parse(host).isIp ? host : null
  } catch {
    return null
  }
}

export function domainFromEmail(email?: string) {
  return email?.includes("@") ? hostFromWebsite(email.slice(email.lastIndexOf("@") + 1)) : null
}

export function registrableDomain(host: string) {
  return getDomain(host, { allowPrivateDomains: true })
}

export function isPublicHost(host: string) {
  const parsed = parse(host)
  return parsed.isIcann === true && Boolean(parsed.domain) && !parsed.isIp &&
    !["example.com", "example.net", "example.org"].includes(parsed.domain ?? "")
}

export const commonMailProviders = new Set(["gmail.com", "outlook.com", "hotmail.com", "yahoo.com", "icloud.com", "proton.me", "protonmail.com"])
