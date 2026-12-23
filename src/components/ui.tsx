"use client"
import { Button as RButton, type ButtonProps } from "react-aria-components"
import type { Impact } from "@/lib/types"

type Variant = "primary" | "secondary" | "quiet"
const VARIANT: Record<Variant, string> = {
  primary: "bg-ink text-white data-hovered:bg-[#0c1528] data-pressed:bg-[#0c1528]",
  secondary: "border border-ink/30 bg-card text-ink data-hovered:border-ink",
  quiet: "text-ink underline underline-offset-4 data-hovered:decoration-2",
}
export const btn = (v: Variant = "primary") => `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md px-4 font-medium outline-none data-disabled:cursor-not-allowed data-disabled:opacity-60 ${VARIANT[v]}`

export function Button({ variant = "primary", className = "", ...p }: Omit<ButtonProps, "className"> & { variant?: Variant; className?: string }) {
  return <RButton {...p} className={`${btn(variant)} ${className}`} />
}

const IMPACT_CLS: Record<Impact, string> = {
  critical: "bg-fail text-white",
  serious: "bg-fail-bg text-fail border border-fail/30",
  moderate: "bg-warn-bg text-warn border border-warn/30",
  minor: "bg-paper text-ink-2 border border-line",
}
export function ImpactBadge({ impact }: { impact: Impact | null }) {
  if (!impact) return null
  return <span className={`inline-flex items-center rounded px-1.5 py-px text-xs font-semibold uppercase tracking-wide ${IMPACT_CLS[impact]}`}>{impact}</span>
}

export function LevelBadge({ level, new22 }: { level: string; new22?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="rounded border border-ink/25 px-1.5 py-px text-xs font-semibold">Level {level}</span>
      {new22 && <span className="rounded bg-brass/25 px-1.5 py-px text-xs font-semibold text-rail">New in 2.2</span>}
    </span>
  )
}
