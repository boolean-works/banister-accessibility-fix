"use client"
import { useSearchParams } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { Checkbox, Form, Input, Label, NumberField, Radio, RadioGroup, Tab, TabList, TabPanel, Tabs, Text, TextField, Group, Button as RButton } from "react-aria-components"
import { Button } from "@/components/ui"
import { SAMPLE } from "@/content/samples"
import { statement } from "@/lib/statement"
import type { Report } from "@/lib/types"

type Source = "after" | "before" | "scan"

/** Tiny Markdown preview for the statement's own output: headings, bullets, bold. */
function Preview({ md }: { md: string }) {
  const inline = (t: string) => t.split(/(\*\*[^*]+\*\*)/).map((p, i) => p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : p)
  const out: React.ReactNode[] = []
  let list: React.ReactNode[] = []
  const flush = () => { if (list.length) { out.push(<ul key={out.length} className="my-2 list-disc space-y-1 pl-5">{list}</ul>); list = [] } }
  md.split("\n").forEach((line, i) => {
    if (/^\s*- /.test(line)) { list.push(<li key={i} className={/^\s{2}/.test(line) ? "ml-5" : ""}>{inline(line.replace(/^\s*- /, ""))}</li>); return }
    flush()
    if (line.startsWith("# ")) out.push(<h2 key={i} className="text-2xl font-semibold">{line.slice(2)}</h2>)
    else if (line.startsWith("## ")) out.push(<h3 key={i} className="mt-5 text-lg font-semibold">{line.slice(3)}</h3>)
    else if (line.trim()) out.push(<p key={i} className="my-2">{inline(line)}</p>)
  })
  flush()
  return <div className="break-words">{out}</div>
}

export function StatementClient() {
  const params = useSearchParams()
  const [lastScan, setLastScan] = useState<Report | null>(null)
  const [src, setSrc] = useState<Source>("after")
  const [org, setOrg] = useState(SAMPLE.group)
  const [website, setWebsite] = useState(SAMPLE.after.url.replace("https://", ""))
  const [email, setEmail] = useState("access@example.com")
  const [phone, setPhone] = useState("(312) 555-0140")
  const [days, setDays] = useState(5)
  const [manual, setManual] = useState(false)
  const [copied, setCopied] = useState("")

  useEffect(() => {
    let r: Report | null = null
    try { const raw = sessionStorage.getItem("banister:last"); r = raw ? JSON.parse(raw) : null } catch { r = null }
    setLastScan(r)
    const want = params.get("source") as Source | null
    if (want === "scan" && r) { setSrc("scan"); setOrg(""); setWebsite(new URL(r.site).hostname); setEmail(""); setPhone("") }
    else if (want === "before") { setSrc("before"); setWebsite(SAMPLE.before.url.replace("https://", "")) }
  }, [params])

  const report = src === "scan" && lastScan ? lastScan : SAMPLE[src === "before" ? "before" : "after"].report
  const md = useMemo(() => statement(report, { org: org || "Your organisation", website: website || "your website", email: email || "you@example.com", phone: phone || undefined, responseDays: days, manualDone: manual }), [report, org, website, email, phone, days, manual])
  const pick = (v: string) => {
    const s = v as Source
    setSrc(s)
    if (s === "scan" && lastScan) { setOrg(""); setWebsite(new URL(lastScan.site).hostname); setEmail(""); setPhone("") }
    else { setOrg(SAMPLE.group); setWebsite(SAMPLE[s === "before" ? "before" : "after"].url.replace("https://", "")); setEmail("access@example.com"); setPhone("(312) 555-0140") }
  }
  const copy = async () => { try { await navigator.clipboard.writeText(md); setCopied("Copied to the clipboard.") } catch { setCopied("Copy failed: select the Markdown tab and copy by hand.") } }
  const download = () => {
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([md], { type: "text/markdown" }))
    a.download = "accessibility-statement.md"
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const field = "min-h-11 w-full rounded-md border border-ink/40 bg-card px-3 outline-none data-focused:border-ink"

  return (
    <div className="grid gap-8 lg:grid-cols-[22rem_1fr]">
      <Form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
        <RadioGroup value={src} onChange={pick} className="flex flex-col gap-2">
          <Label className="font-semibold">Fill from</Label>
          {([["after", "Sample site after code fixes"], ["before", "Sample site as built"], ["scan", lastScan ? `Your last scan (${new URL(lastScan.site).hostname})` : "Your last scan (none yet in this tab)"]] as const).map(([v, l]) => (
            <Radio key={v} value={v} isDisabled={v === "scan" && !lastScan} className="group flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-line bg-card px-3 data-disabled:cursor-not-allowed data-disabled:opacity-60 data-selected:border-ink">
              <span aria-hidden="true" className="h-5 w-5 shrink-0 rounded-full border-2 border-ink/50 group-data-selected:border-[6px] group-data-selected:border-ink" />{l}
            </Radio>
          ))}
        </RadioGroup>
        <TextField value={org} onChange={setOrg} className="flex flex-col gap-1"><Label className="font-semibold">Organisation name</Label><Input className={field} autoComplete="organization" /></TextField>
        <TextField value={website} onChange={setWebsite} className="flex flex-col gap-1"><Label className="font-semibold">Website</Label><Input className={field} /></TextField>
        <TextField value={email} onChange={setEmail} type="email" className="flex flex-col gap-1"><Label className="font-semibold">Contact email for barriers</Label><Input className={field} autoComplete="email" /></TextField>
        <TextField value={phone} onChange={setPhone} type="tel" className="flex flex-col gap-1"><Label className="font-semibold">Phone (optional)</Label><Input className={field} autoComplete="tel" /></TextField>
        <NumberField value={days} onChange={(v) => setDays(Number.isFinite(v) ? v : 5)} minValue={1} maxValue={30} className="flex flex-col gap-1">
          <Label className="font-semibold">Reply within (business days)</Label>
          <Group className="flex w-40 overflow-hidden rounded-md border border-ink/40 bg-card">
            <RButton slot="decrement" className="w-11 cursor-pointer text-lg">−</RButton>
            <Input className="min-h-11 w-full min-w-0 border-x border-line bg-card text-center outline-none" />
            <RButton slot="increment" className="w-11 cursor-pointer text-lg">+</RButton>
          </Group>
        </NumberField>
        <Checkbox isSelected={manual} onChange={setManual} className="group flex min-h-11 cursor-pointer items-start gap-3">
          <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border-2 border-ink/60 bg-card group-data-selected:border-ink group-data-selected:bg-ink">
            <svg viewBox="0 0 18 18" className="hidden h-4 w-4 group-data-selected:block"><path d="M3.5 9.5l3.5 3.5 7.5-8" fill="none" stroke="#fff" strokeWidth="2.5" /></svg>
          </span>
          <span>The manual checks are done and found no barriers<Text slot="description" className="block text-sm text-ink-2">Only then can the statement say the pages meet WCAG 2.2 AA. Until then it says &quot;partially conformant&quot;.</Text></span>
        </Checkbox>
      </Form>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Button onPress={copy}>Copy Markdown</Button>
          <Button variant="secondary" onPress={download}>Download .md</Button>
          <p role="status" className="text-sm text-ink-2">{copied}</p>
        </div>
        <Tabs className="mt-4">
          <TabList aria-label="Statement view" className="flex gap-1 border-b border-line">
            {[["preview", "Preview"], ["md", "Markdown"]].map(([id, l]) => <Tab key={id} id={id} className="-mb-px flex min-h-11 cursor-pointer items-center border-b-[3px] border-transparent px-3 font-medium text-ink-2 outline-none data-selected:border-rail data-selected:text-ink data-focus-visible:outline-3 data-focus-visible:outline-[#1f5fa8]">{l}</Tab>)}
          </TabList>
          <TabPanel id="preview" className="mt-4 rounded-xl border border-line bg-card p-5 outline-none"><Preview md={md} /></TabPanel>
          <TabPanel id="md" className="mt-4 outline-none"><pre className="max-h-[40rem] overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-card p-4 text-sm">{md}</pre></TabPanel>
        </Tabs>
      </div>
    </div>
  )
}
