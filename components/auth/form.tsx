"use client"

import { useTranslations } from "@/components/layout/language"

import { useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormError, FormField } from "@/components/ui/form-field"
import { Busy, Notice } from "@/components/layout/page"
import { postJson } from "@/lib/client-api"
import { authFormSchema, type AuthInput, type AuthMode } from "@/lib/auth/schema"

const submitLabel: Record<AuthMode, string> = {
  login: "Sign in", register: "Create account", "forgot-password": "Send reset link", "reset-password": "Set new password", "resend-verification": "Resend verification email",
}
const subscribe = () => () => {}
const hydrated = () => true
const serverSnapshot = () => false

export function AuthForm({ mode, available, callbackFailed, next }: { mode: AuthMode; available: boolean; callbackFailed?: boolean; next?: string }) {
  const t = useTranslations()
  const ready = useSyncExternalStore(subscribe, hydrated, serverSnapshot)
  const [visible, setVisible] = useState(false)
  const [serverError, setServerError] = useState(callbackFailed ? "This email link could not be confirmed. Request a new link and try again." : "")
  const [message, setMessage] = useState("")
  const { control, register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<AuthInput>({
    resolver: zodResolver(authFormSchema(mode)), defaultValues: { email: "", password: "", confirmation: "", name: "", terms: false },
  })
  const needsConfirmation = mode === "register" || mode === "reset-password"

  const password = useWatch({ control, name: "password" })
  const strength = password.length < 12 ? "Too short" : password.length < 16 ? "Meets length requirement" : "Long password"

  const submit = handleSubmit(async (values) => {
    setServerError("")
    setMessage("")
    if (!available) {
      setServerError("Account services are unavailable until Supabase is configured.")
      return
    }
    try {
      const reply = await postJson<{ next?: string; message?: string }>("/api/auth/" + mode, { ...values, next })
      if (reply.next) {
        window.location.replace(reply.next)
        return
      }
      if (reply.message) {
        setMessage(reply.message)
        reset()
      }
    } catch (error) {
      setServerError(error instanceof TypeError ? "Check your connection and try again." : error instanceof Error ? error.message : "The account request did not complete.")
    }
  })

  return (
    <form method="post" className="mt-5 grid gap-4" onSubmit={submit} noValidate>
      {mode === "register" && (
        <FormField id="auth-name" label={t("Full name")} error={t(errors.name?.message ?? "")}>
          <Input id="auth-name" autoComplete="name" maxLength={80} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "auth-name-error" : undefined} disabled={!ready} {...register("name")} />
        </FormField>
      )}
      {mode !== "reset-password" && (
        <FormField id="auth-email" label={t("Email address")} error={t(errors.email?.message ?? "")}>
          <Input id="auth-email" disabled={!ready} type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "auth-email-error" : undefined} {...register("email")} />
        </FormField>
      )}
      {mode !== "forgot-password" && mode !== "resend-verification" && (
        <FormField id="auth-password" label={t(mode === "reset-password" ? "New password" : "Password")} error={t(errors.password?.message ?? "")}>
          <div className="relative">
            <Input id="auth-password" disabled={!ready} className="pr-12" type={visible ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "auth-password-error" : undefined} {...register("password")} />
            <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 size-8 -translate-y-1/2" type="button" disabled={!ready} aria-label={t(visible ? "Hide password" : "Show password")} onClick={() => setVisible(!visible)}>
              {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
            </Button>
          </div>
        </FormField>
      )}
      {needsConfirmation && (
        <div className="auth-strength" aria-live="polite">
          <meter min={0} max={16} low={12} optimum={16} value={Math.min(password.length, 16)} aria-label={t("Password length")} />
          <span>{t(password ? strength : "Use at least 12 characters.")}</span>
        </div>
      )}
      {needsConfirmation && (
        <FormField id="auth-confirmation" label={t("Confirm password")} error={t(errors.confirmation?.message ?? "")}>
          <Input id="auth-confirmation" disabled={!ready} type={visible ? "text" : "password"} autoComplete="new-password" aria-invalid={Boolean(errors.confirmation)} aria-describedby={errors.confirmation ? "auth-confirmation-error" : undefined} {...register("confirmation")} />
        </FormField>
      )}
      {mode === "register" && (
        <div>
          <div className="flex items-start gap-2 text-sm"><input id="auth-terms" className="mt-1 size-4 shrink-0 accent-primary" type="checkbox" disabled={!ready} aria-invalid={Boolean(errors.terms)} aria-describedby={errors.terms ? "auth-terms-error" : undefined} {...register("terms")} /><div><label htmlFor="auth-terms">{t("I accept the terms and privacy policy.")}</label> <Link href="/terms" className="inline-link">{t("Terms")}</Link> · <Link href="/privacy" className="inline-link">{t("Privacy Policy")}</Link></div></div>
          {errors.terms && <p id="auth-terms-error" className="mt-1 text-sm text-destructive">{t(errors.terms.message ?? "")}</p>}
        </div>
      )}
      {mode === "login" && <a href="/forgot-password" className="inline-link justify-self-end text-sm">{t("Forgot your password?")}</a>}
      <FormError message={t(serverError)} />
      {serverError === "Confirm your email before signing in." && <Link href="/verify-email" className="inline-link text-sm">{t("Resend verification email")}</Link>}
      {message && <div role="status"><Notice>{t(message)}</Notice></div>}
      <Button type="submit" size="lg" disabled={!ready || isSubmitting}>{isSubmitting ? <Busy label={t("Please wait")} /> : t(submitLabel[mode])}</Button>
    </form>
  )
}
