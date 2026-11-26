"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormError, FormField } from "@/components/ui/form-field"
import { Busy, Notice } from "@/components/layout/page"
import { postJson } from "@/lib/client-api"
import { authFormSchema, type AuthInput, type AuthMode } from "@/lib/auth/schema"

const submitLabel: Record<AuthMode, string> = {
  login: "Sign in", register: "Create account", "forgot-password": "Send reset link", "reset-password": "Set new password",
}

export function AuthForm({ mode, available, callbackFailed }: { mode: AuthMode; available: boolean; callbackFailed?: boolean }) {
  const router = useRouter()
  const [visible, setVisible] = useState(false)
  const [serverError, setServerError] = useState(callbackFailed ? "This email link could not be confirmed. Request a new link and try again." : "")
  const [message, setMessage] = useState("")
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<AuthInput>({
    resolver: zodResolver(authFormSchema(mode)), defaultValues: { email: "", password: "", confirmation: "" },
  })
  const needsConfirmation = mode === "register" || mode === "reset-password"

  const submit = handleSubmit(async (values) => {
    setServerError("")
    setMessage("")
    if (!available) {
      setServerError("Account services are unavailable until Supabase is configured.")
      return
    }
    try {
      const reply = await postJson<{ next?: string; message?: string }>("/api/auth/" + mode, values)
      if (reply.next) {
        router.replace(reply.next)
        router.refresh()
      }
      if (reply.message) {
        setMessage(reply.message)
        reset()
      }
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "The account request did not complete.")
    }
  })

  return (
    <form className="mt-5 grid gap-4" onSubmit={submit} noValidate>
      {mode !== "reset-password" && (
        <FormField id="auth-email" label="Email address" error={errors.email?.message}>
          <Input id="auth-email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "auth-email-error" : undefined} {...register("email")} />
        </FormField>
      )}
      {mode !== "forgot-password" && (
        <FormField id="auth-password" label={mode === "reset-password" ? "New password" : "Password"} error={errors.password?.message}>
          <div className="relative">
            <Input id="auth-password" className="pr-12" type={visible ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "auth-password-error" : undefined} {...register("password")} />
            <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 size-8 -translate-y-1/2" type="button" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}>
              {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
            </Button>
          </div>
        </FormField>
      )}
      {needsConfirmation && (
        <FormField id="auth-confirmation" label="Confirm password" error={errors.confirmation?.message}>
          <Input id="auth-confirmation" type={visible ? "text" : "password"} autoComplete="new-password" aria-invalid={Boolean(errors.confirmation)} aria-describedby={errors.confirmation ? "auth-confirmation-error" : undefined} {...register("confirmation")} />
        </FormField>
      )}
      {mode === "login" && <Link href="/forgot-password" className="inline-link justify-self-end text-sm">Forgot your password?</Link>}
      <FormError message={serverError} />
      {message && <div role="status"><Notice>{message}</Notice></div>}
      <Button type="submit" size="lg" disabled={isSubmitting}>{isSubmitting ? <Busy label="Please wait" /> : submitLabel[mode]}</Button>
    </form>
  )
}
