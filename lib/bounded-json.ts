export async function readBoundedJson(message: Request | Response, byteLimit: number): Promise<unknown> {
  const mediaType = message.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase()
  if (mediaType !== "application/json" && mediaType !== "application/rdap+json") {
    await message.body?.cancel().catch(() => undefined)
    return null
  }
  if (Number(message.headers.get("content-length")) > byteLimit || !message.body) {
    await message.body?.cancel().catch(() => undefined)
    return null
  }

  const reader = message.body.getReader()
  const decoder = new TextDecoder("utf-8", { fatal: true })
  let content = ""
  let size = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > byteLimit) return null
      content += decoder.decode(value, { stream: true })
    }
    return JSON.parse(content + decoder.decode())
  } catch {
    return null
  } finally {
    await reader.cancel().catch(() => undefined)
    reader.releaseLock()
  }
}
