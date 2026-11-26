import "server-only"

export function canPreview() {
  return process.env.NODE_ENV === "development"
}

export function isPreview(value?: string) {
  return canPreview() && value === "1"
}
