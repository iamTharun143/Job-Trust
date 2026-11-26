"use client"

import { Button } from "@/components/ui/button"

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="container-narrow page-shell">
      <div className="panel p-7">
        <h1 className="page-title">This page couldn’t load</h1>
        <p className="page-lead mb-5">Try loading the page again.</p>
        <Button type="button" onClick={reset}>Try again</Button>
      </div>
    </div>
  )
}
