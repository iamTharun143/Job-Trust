type ApiResponse<T> = { data: T; error: null } | { data: null; error: { code: string; message: string } }

export async function sendJson<T>(path: string, method: "POST" | "PATCH" | "DELETE", payload?: unknown): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  const result: ApiResponse<T> | null = await response.json().catch(() => null)
  if (!result) throw new Error("The request could not be completed. Please try again.")
  if (!response.ok || result.error) {
    throw new Error(result.error?.message ?? "The request could not be completed. Please try again.")
  }
  return result.data
}

export function postJson<T>(path: string, payload: unknown) {
  return sendJson<T>(path, "POST", payload)
}
