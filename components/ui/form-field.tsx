import type { ReactNode } from "react"

export function FormField({ id, label, hint, error, children }: {
  id: string; label: string; hint?: string; error?: string; children: ReactNode
}) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <label htmlFor={id} className="form-label">{label}</label>
      {children}
      {hint && <p id={id + "-hint"} className="form-help">{hint}</p>}
      {error && <p id={id + "-error"} className="form-error" role="alert">{error}</p>}
    </div>
  )
}

export function FormError({ message }: { message?: string }) {
  return message ? <p className="form-alert" role="alert">{message}</p> : null
}
