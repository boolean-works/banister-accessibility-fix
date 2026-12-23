"use client"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Form, Input, Label, Text, TextField } from "react-aria-components"
import { Button } from "./ui"

/** A plain GET form to /scan, so it works before JavaScript loads; RAC handles labels and errors. */
export function ScanForm({ defaultUrl = "", compact = false }: { defaultUrl?: string; compact?: boolean }) {
  const router = useRouter()
  const [url, setUrl] = useState(defaultUrl)
  return (
    <Form action="/scan" method="get" onSubmit={(e) => { e.preventDefault(); if (url.trim()) router.push(`/scan?url=${encodeURIComponent(url.trim())}`) }} className="w-full">
      <TextField name="url" value={url} onChange={setUrl} isRequired type="text" inputMode="url" autoComplete="url" className="flex flex-col gap-1">
        <Label className="font-semibold">{compact ? "Website address" : "Your website address"}</Label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input placeholder="www.example.com" className="min-h-12 flex-1 rounded-md border border-ink/40 bg-card px-3 text-base outline-none data-focused:border-ink data-invalid:border-fail" />
          <Button type="submit" className="min-h-12 px-5">Scan up to 5 pages</Button>
        </div>
        <Text slot="description" className="text-sm text-ink-2">Runs axe-core in a real Chromium browser. Takes 10 to 40 seconds. Nothing is stored.</Text>
      </TextField>
    </Form>
  )
}
