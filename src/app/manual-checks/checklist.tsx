"use client"
import { useEffect, useState } from "react"
import { Checkbox, CheckboxGroup, Label, Meter } from "react-aria-components"
import { MANUAL_CHECKS } from "@/lib/rules"
import { criterion } from "@/lib/wcag"

const KEY = "banister:manual"

export function Checklist() {
  const [done, setDone] = useState<string[]>([])
  useEffect(() => { try { setDone(JSON.parse(localStorage.getItem(KEY) ?? "[]")) } catch { /* ignore */ } }, [])
  const change = (v: string[]) => { setDone(v); try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* ignore */ } }
  return (
    <div>
      <Meter value={done.length} maxValue={MANUAL_CHECKS.length} className="flex max-w-md flex-col gap-2">
        {({ percentage }) => (
          <>
            <div className="flex justify-between text-sm"><Label className="font-semibold">Checks done</Label><span>{done.length} of {MANUAL_CHECKS.length}</span></div>
            <div className="h-3 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-pass" style={{ width: `${percentage}%` }} /></div>
          </>
        )}
      </Meter>
      <CheckboxGroup value={done} onChange={change} aria-label="Manual checks" className="mt-6 grid gap-3 md:grid-cols-2">
        {MANUAL_CHECKS.map((c) => (
          <Checkbox key={c.id} value={c.id} className="group flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-card p-4 data-selected:border-pass/50 data-selected:bg-pass-bg">
            <span aria-hidden="true" className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded border-2 border-ink/60 bg-card group-data-selected:border-pass group-data-selected:bg-pass">
              <svg viewBox="0 0 18 18" className="hidden h-4 w-4 group-data-selected:block"><path d="M3.5 9.5l3.5 3.5 7.5-8" fill="none" stroke="#fff" strokeWidth="2.5" /></svg>
            </span>
            <span>
              <span className="block font-display font-semibold">{c.title}</span>
              <span className="mt-1 block text-ink-2">{c.how}</span>
              <span className="mt-2 block text-sm text-ink-2">WCAG {c.sc.map((id) => `${id} ${criterion(id)?.name ?? ""}`.trim()).join(" · ")}</span>
            </span>
          </Checkbox>
        ))}
      </CheckboxGroup>
      <p className="mt-4 text-sm text-ink-2">Your ticks are saved in this browser only.</p>
    </div>
  )
}
