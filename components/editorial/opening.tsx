"use client"

import { LazyMotion, MotionConfig, domAnimation } from "motion/react"
import * as m from "motion/react-m"
import type { ReactNode } from "react"

export function Opening({ title, description, actions, note }: { title: ReactNode; description: string; actions: ReactNode; note: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <m.div className="editorial-lead" initial={{ y: 8 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 145, damping: 24 }}>
          <h1>{title}</h1>
          <m.p className="editorial-deck" initial={{ y: 8 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 145, damping: 24, delay: 0.07 }}>{description}</m.p>
          <m.div className="editorial-actions" initial={{ y: 8 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 145, damping: 24, delay: 0.13 }}>{actions}</m.div>
          <p className="editorial-scan-note">{note}</p>
        </m.div>
      </LazyMotion>
    </MotionConfig>
  )
}
