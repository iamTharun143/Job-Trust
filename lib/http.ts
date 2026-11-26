import { NextResponse } from "next/server"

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

export async function readJson(request: Request, byteLimit: number): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null
  if (Number(request.headers.get("content-length")) > byteLimit || !request.body) return null
  const reader = request.body.getReader()
  const decoder = new TextDecoder()
  let content = ""
  let size = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > byteLimit) {
        await reader.cancel()
        return null
      }
      content += decoder.decode(value, { stream: true })
    }
    return JSON.parse(content + decoder.decode())
  } catch {
    return null
  } finally {
    reader.releaseLock()
  }
}
