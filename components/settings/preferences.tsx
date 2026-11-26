"use client"

import { useSyncExternalStore, useState } from "react"
import { useTheme } from "next-themes"
import { useRouter } from "next/navigation"
import { Laptop, LogOut, Moon, Sun } from "lucide-react"
import { postJson } from "@/lib/client-api"
import { Button } from "@/components/ui/button"
import { FormError } from "@/components/ui/form-field"
import { Busy } from "@/components/layout/page"

const themes = [{ id: "light", label: "Light", icon: Sun }, { id: "dark", label: "Dark", icon: Moon }, { id: "system", label: "Device", icon: Laptop }]
const subscribe = () => () => undefined
const ready = () => true
const notReady = () => false

export function ThemeSettings() {
  const hydrated = useSyncExternalStore(subscribe, ready, notReady)
  const { theme, setTheme } = useTheme()

  return (
    <fieldset className="min-w-0">
      <legend className="font-heading text-xl font-extrabold">Appearance</legend>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">Set the color theme for this browser.</p>
      <div className="mt-4 grid gap-2 min-[470px]:grid-cols-3">
        {themes.map(({ id, icon: Icon, label }) => (
          <label key={id} className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border px-3 py-2.5 text-sm font-semibold has-checked:border-primary has-checked:bg-muted">
            <input type="radio" name="theme" value={id} checked={(hydrated ? theme : "light") === id} onChange={() => setTheme(id)} className="size-4 accent-primary" />
            <Icon size={16} aria-hidden />{label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function SignOutButton() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function signOut() {
    setBusy(true)
    setError("")
    try {
      await postJson("/api/auth/logout", {})
      router.replace("/")
      router.refresh()
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Could not sign out.")
      setBusy(false)
    }
  }

  return <div className="grid gap-2"><FormError message={error} /><Button type="button" disabled={busy} variant="secondary" onClick={signOut}>{busy ? <Busy label="Signing out" /> : <><LogOut aria-hidden />Sign out</>}</Button></div>
}
