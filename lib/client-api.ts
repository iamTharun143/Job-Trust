type ApiResponse<T> = { data: T; error: null } | { data: null; error: { code: string; message: string } }

export async function postJson<T>(path: string, payload: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  const result: ApiResponse<T> = await response.json()
  if (!response.ok || result.error) {
    throw new Error(result.error?.message ?? "The request could not be completed. Please try again.")
  }
  return result.data
}
