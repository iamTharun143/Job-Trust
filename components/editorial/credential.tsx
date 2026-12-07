"use client"

import dynamic from "next/dynamic"
import { Component, useEffect, useRef, useState, type ReactNode } from "react"

const CredentialScene = dynamic(() => import("./credential-scene"), { ssr: false })

class CanvasBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

export function Credential() {
  const host = useRef<HTMLDivElement>(null)
  const [eligible, setEligible] = useState(false)
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const element = host.current
    if (!element) return
    const query = window.matchMedia("(min-width: 900px) and (pointer: fine) and (prefers-reduced-motion: no-preference)")
    const capabilities = navigator as Navigator & { deviceMemory?: number }
    const update = () => {
      const canRender = query.matches && (capabilities.deviceMemory ?? 8) >= 4 &&
        (navigator.hardwareConcurrency || 4) >= 4 && Boolean(window.WebGL2RenderingContext)
      setEligible(canRender)
      if (!canRender) setReady(false)
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting)
      if (!entry.isIntersecting) setReady(false)
    }, { rootMargin: "32px" })
    query.addEventListener("change", update)
    observer.observe(element)
    update()
    return () => {
      query.removeEventListener("change", update)
      observer.disconnect()
    }
  }, [])

  return (
    <div className="credential-stage" ref={host} aria-hidden="true" data-webgl={eligible && visible && ready ? "ready" : undefined}>
      <div className="credential-fallback">
        <div className="credential-sheet">
          <span className="credential-brand">JobTrust</span>
          <span className="credential-seal"><i /></span>
          <span className="credential-rules"><i /><i /><i /></span>
        </div>
      </div>
      {eligible && visible && <CanvasBoundary><CredentialScene onReady={() => setReady(true)} onLost={() => setReady(false)} /></CanvasBoundary>}
    </div>
  )
}
