import { z } from "zod"
import { authSchema } from "@/lib/validation/forms"

export const authModes = ["login", "register", "forgot-password", "reset-password"] as const
export type AuthMode = typeof authModes[number]

export function authFormSchema(mode: AuthMode) {
  return authSchema.extend({
    email: mode === "reset-password" ? z.string().max(254) : authSchema.shape.email,
    confirmation: z.string().max(128),
  }).superRefine((values, context) => {
    if (mode === "forgot-password") return
    const minimum = mode === "login" ? 1 : 8
    if (values.password.length < minimum) {
      context.addIssue({ code: "custom", path: ["password"], message: minimum === 1 ? "Enter your password." : "Use at least 8 characters." })
    }
    if ((mode === "register" || mode === "reset-password") && values.password !== values.confirmation) {
      context.addIssue({ code: "custom", path: ["confirmation"], message: "Passwords must match." })
    }
  })
}

export type AuthInput = z.infer<ReturnType<typeof authFormSchema>>
