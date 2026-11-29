"use client"

import { useTranslations } from "@/components/layout/language"

import { ThemeProvider, useTheme } from "next-themes"
import type { ReactNode } from "react"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Toaster } from "sonner"

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      {children}
      <Toaster position="bottom-right" richColors closeButton />
    </ThemeProvider>
  )
}

export function ThemeToggle() {
  const t = useTranslations()
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <Button variant="ghost" size="icon" type="button" aria-label={t("Toggle color theme")} onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
      <Moon className="dark:hidden" aria-hidden />
      <Sun className="hidden dark:block" aria-hidden />
    </Button>
  )
}
