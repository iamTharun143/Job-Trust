"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import type { AiResult } from "@/lib/ai/contracts"
import type { ScanResult } from "@/lib/risk/types"

export type SessionResult = { result: ScanResult; ai?: AiResult; demo: boolean; saveToken: string | null; signedIn: boolean }
const ScanContext = createContext<{ session: SessionResult | null; setSession: (value: SessionResult | null) => void } | null>(null)

export function ScanSessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionResult | null>(null)
  return <ScanContext.Provider value={{ session, setSession }}>{children}</ScanContext.Provider>
}

export function useScanSession() {
  const context = useContext(ScanContext)
  if (!context) throw new Error("ScanSessionProvider is required.")
  return context
}
