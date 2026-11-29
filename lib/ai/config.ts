import "server-only"

import { hasSharedLimiter } from "@/lib/security/rate-limit"

export const defaultGroqModel = "qwen/qwen3.8-27b"
const models = [defaultGroqModel, "openai/gpt-oss-20b"] as const

export function groqConfig() {
  const apiKey = process.env.GROQ_API_KEY?.trim()
  const model = process.env.GROQ_MODEL?.trim() || defaultGroqModel
  if (!apiKey || !models.some((candidate) => candidate === model)) return null
  return { apiKey, model }
}

export function groqEnabled() {
  return Boolean(groqConfig() && (process.env.NODE_ENV === "development" || hasSharedLimiter()))
}
