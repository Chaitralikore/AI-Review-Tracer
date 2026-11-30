import { Info } from "lucide-react"
import type { TraceStore } from "../lib/useTraceStore"

function pct(n: number, d: number): string {
  if (d === 0) return "0%"
  return `${(Math.round((n / d) * 1000) / 10).toString()}%`
}

export function SummaryTab({ store }: { store: TraceStore }) {
  const { traces } = store.data
  const ok = traces.filter((t) => t.status === "OK").length
  const minor = traces.filter((t) => t.status === "Minor").length
  const issue = traces.filter((t) => t.status === "Issue").length
  const annotated = ok + minor + issue
  const remaining = traces.length - annotated

  return (
    <section className="mx-auto flex max-w-5xl flex-col gap-ds-xl" aria-label="Summary" data-oid="6745ffc478" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false" data-oid-text-source="element:div|element:div|element:div|expression:585e4d707596">
      <div className="flex flex-col gap-ds-xs" data-oid="8a36a5f9bf">
        <h2 className="type-display text-foreground" data-oid="234ddec886">Summary</h2>
        <p className="type-body text-muted-foreground" data-oid="239cbfce83" data-oid-text-editable="false" data-oid-text-source="expression:bf40af4bf8a8|text|expression:5c0c111fc286|text|expression:398658a601d9|text">
          {annotated} of {traces.length} traces annotated · {remaining} remaining. Percentages are of annotated traces.
        </p>
      </div>

      <div className="flex items-start gap-ds-sm rounded-lg border border-border bg-muted px-ds-md py-ds-sm" data-oid="47b2c26e23">
        <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden data-oid="360023d084" />
        <p className="type-label text-foreground" data-oid="e2e4227457">Counts come from a hand-written sample.</p>
      </div>

      <div className="grid gap-ds-lg md:grid-cols-3" data-oid="b1e13898f1">
        <div className="flex flex-col gap-ds-sm rounded-lg border border-border border-t-4 border-t-success bg-card p-ds-lg" data-oid="9fa85f92a4">
          <h3 className="type-label text-muted-foreground" data-oid="07a3bf49ba">OK</h3>
          <p className="type-display text-foreground" data-oid="112e6a293b">{ok}</p>
          <p className="type-caption text-muted-foreground" data-oid="03593f4d5a" data-oid-text-editable="false" data-oid-text-source="expression:693f351d5994|text">{pct(ok, annotated)} of annotated</p>
        </div>
        <div className="flex flex-col gap-ds-sm rounded-lg border border-border border-t-4 border-t-warning bg-card p-ds-lg" data-oid="5e2acc09f4">
          <h3 className="type-label text-muted-foreground" data-oid="14f9dba8fa">Minor</h3>
          <p className="type-display text-foreground" data-oid="515eb731e4">{minor}</p>
          <p className="type-caption text-muted-foreground" data-oid="1ab8651669" data-oid-text-editable="false" data-oid-text-source="expression:3f3df1c98b7f|text">{pct(minor, annotated)} of annotated</p>
        </div>
        <div className="flex flex-col gap-ds-sm rounded-lg border border-border border-t-4 border-t-destructive bg-card p-ds-lg" data-oid="0f569a2cfc">
          <h3 className="type-label text-muted-foreground" data-oid="3236bb9bfd">Issue</h3>
          <p className="type-display text-foreground" data-oid="0010409f81">{issue}</p>
          <p className="type-caption text-muted-foreground" data-oid="0ab2497892" data-oid-text-editable="false" data-oid-text-source="expression:570d1c9e188b|text">{pct(issue, annotated)} of annotated</p>
        </div>
      </div>

      {annotated > 0 && (
        <div className="flex flex-col gap-ds-sm" data-oid="2375667f21">
          <h3 className="type-label text-muted-foreground" data-oid="7e73185702">Share of annotated traces</h3>
          <div className="flex h-3 overflow-hidden rounded-full bg-muted" aria-hidden data-oid="2986eb40b5">
            <div className="bg-success" style={{ width: `${(ok / annotated) * 100}%` }} data-oid="6e7ed3a115" data-oid-style-dynamic="width" />
            <div className="bg-warning" style={{ width: `${(minor / annotated) * 100}%` }} data-oid="3f33bdcf18" data-oid-style-dynamic="width" />
            <div className="bg-destructive" style={{ width: `${(issue / annotated) * 100}%` }} data-oid="62f5b7a991" data-oid-style-dynamic="width" />
          </div>
        </div>
      )}
    </section>
  )
}
