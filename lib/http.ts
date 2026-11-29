import { NextResponse } from "next/server"

export { readBoundedJson as readJson } from "@/lib/bounded-json"

export const privateHeaders = { "Cache-Control": "no-store" }

export function success<T>(data: T, status = 200) {
  return NextResponse.json({ data, error: null }, { status, headers: privateHeaders })
}

export function failure(code: string, message: string, status: number) {
  return NextResponse.json({ data: null, error: { code, message } }, { status, headers: privateHeaders })
}

export function acceptsOrigin(request: Request) {
  const origin = request.headers.get("origin")
  if (!origin || request.headers.get("sec-fetch-site") === "cross-site") return false
  const configured = process.env.APP_BASE_URL
  try {
    return origin === (configured ? new URL(configured).origin : new URL(request.url).origin)
  } catch {
    return false
  }
}
