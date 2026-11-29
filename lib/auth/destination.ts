const accountPaths = new Set([
  "/dashboard", "/dashboard/reports", "/reports/new", "/admin", "/scan", "/scan/result",
  "/verify", "/recruiter", "/reports", "/settings", "/help",
])

export function accountDestination(value: unknown) {
  if (typeof value !== "string" || value.length > 120) return "/dashboard"
  const [path, query] = value.split("?", 2)
  if (!accountPaths.has(path) && !/^\/dashboard\/scans\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.test(path)) return "/dashboard"
  if (path === "/scan" && query === "example=1") return "/scan?example=1"
  return path
}

export function signInPath(destination: string) {
  return "/login?next=" + encodeURIComponent(accountDestination(destination))
}
