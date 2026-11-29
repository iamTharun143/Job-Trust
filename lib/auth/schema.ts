import { z } from "zod"
import { authSchema } from "@/lib/validation/forms"

export const authModes = ["login", "register", "forgot-password", "reset-password", "resend-verification"] as const
export type AuthMode = typeof authModes[number]

export function authFormSchema(mode: AuthMode) {
  return authSchema.extend({
    email: mode === "reset-password" ? z.string().max(254) : authSchema.shape.email,
    confirmation: z.string().max(128),
    name: z.string().trim().max(80),
    terms: z.boolean(),
  }).superRefine((values, context) => {
    if (mode === "forgot-password" || mode === "resend-verification") return
    const minimum = mode === "login" ? 1 : 12
    if (values.password.length < minimum) {
      context.addIssue({ code: "custom", path: ["password"], message: minimum === 1 ? "Enter your password." : "Use at least 12 characters." })
    }
    if ((mode === "register" || mode === "reset-password") && values.password !== values.confirmation) {
      context.addIssue({ code: "custom", path: ["confirmation"], message: "Passwords must match." })
    }
    if (mode === "register") {
      if (!values.name || /[\p{Cc}\p{Cf}]/u.test(values.name)) {
        context.addIssue({ code: "custom", path: ["name"], message: "Enter your full name." })
      }
      if (!values.terms) context.addIssue({ code: "custom", path: ["terms"], message: "Accept the terms and privacy policy to continue." })
    }
  })
}

export type AuthInput = z.infer<ReturnType<typeof authFormSchema>>
