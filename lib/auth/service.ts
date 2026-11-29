import "server-only"

import { createClient } from "@supabase/supabase-js"
import { authConfig, serviceKey } from "./config"

export function serviceClient() {
  const config = authConfig()
  const key = serviceKey()
  if (!config || !key) return null
  return createClient(config.url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      fetch: (input, init) => {
        const timeout = AbortSignal.timeout(5_000)
        const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout
        return fetch(input, { ...init, cache: "no-store", signal })
      },
    },
  })
}
