import { useEffect } from "react"
import { ChevronLeft, ChevronRight, FileUp } from "lucide-react"
import type { TraceStore } from "../lib/useTraceStore"

type Props = { store: TraceStore; onImportV2Click: () => void }

export function CompareTab({ store, onImportV2Click }: Props) {
  const { data, updateTrace, setCompareIndex } = store
  const items = data.traces.map((t, i) => ({ t, i })).filter(({ t }) => t.v2_output.trim())
  const total = items.length
  const ci = Math.max(0, Math.min(data.compareIndex, total - 1))
  const current = items[ci]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT")) return
      if (e.key === "ArrowLeft" && ci > 0) setCompareIndex(ci - 1)
      if (e.key === "ArrowRight" && ci < total - 1) setCompareIndex(ci + 1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [ci, total, setCompareIndex])

  if (!current) {
    return (
      <section className="flex flex-col items-center gap-ds-md rounded-md border border-dashed border-foreground px-ds-lg py-ds-3xl" data-oid="146fd14f09" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
        <h2 className="type-heading text-foreground" data-oid="6dcd0fcc29">No v2 outputs yet</h2>
        <p className="type-body max-w-md text-center text-muted-foreground" data-oid="2d8e89c699">
          Use Import v2 results to load a CSV with id, v2_output and optionally v2_verdict. Rows are merged into your traces by id.
        </p>
        <button type="button" className="ds-button ds-button-primary" onClick={onImportV2Click} data-oid="8d07471243">
          <FileUp className="size-4" aria-hidden data-oid="340e515403" />
          Import v2 results
        </button>
      </section>
    )
  }

  const { t, i } = current

  return (
    <section className="flex flex-col gap-ds-lg" aria-label="Compare v1 and v2" data-oid="0537f8ca29" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false" data-oid-text-source="element:div|expression:be6231544541|element:div|element:p|element:nav">
      <div className="flex flex-wrap items-end justify-between gap-ds-md" data-oid="aea2edbaec">
        <ul className="flex flex-wrap items-center gap-ds-sm" aria-label="Trace details" data-oid="e9a0fe1f52" data-oid-text-editable="false" data-oid-text-source="element:li|expression:9bef12044ef5|element:li">
          <li className="type-caption flex gap-ds-xs rounded-sm border border-foreground bg-background px-ds-sm py-ds-xs uppercase text-foreground" data-oid="d4e94b4728">
            <span className="text-muted-foreground" data-oid="104c175a8a">ID</span>
            <span className="break-words" data-oid="93fc34bbd1">{t.id}</span>
          </li>
          {t.scenario.trim() && (
            <li className="type-caption flex max-w-full gap-ds-xs rounded-sm border border-foreground bg-background px-ds-sm py-ds-xs uppercase text-foreground" data-oid="ba9721ce6c">
              <span className="shrink-0 text-muted-foreground" data-oid="aa3ad1f2e7">Scenario</span>
              <span className="break-words" data-oid="29067c4f51">{t.scenario}</span>
            </li>
          )}
          <li
            data-status={t.status}
            className="type-caption flex gap-ds-xs rounded-sm border border-foreground bg-background px-ds-sm py-ds-xs uppercase text-foreground data-[status=Issue]:border-destructive data-[status=Issue]:bg-destructive data-[status=Issue]:text-destructive-foreground data-[status=Minor]:border-warning data-[status=Minor]:bg-warning data-[status=Minor]:text-warning-foreground data-[status=OK]:border-success data-[status=OK]:bg-success data-[status=OK]:text-success-foreground" data-oid="0a9e1cf435"
          >
            <span data-oid="c627d4747c">v1 Status</span>
            <span data-oid="8af1da20b0">{t.status || "Unrated"}</span>
          </li>
        </ul>
        <div className="ds-field w-56" data-oid="28bfe4f42f">
          <label htmlFor="v2-verdict" className="ds-field-label" data-oid="8e63b72283">
            V2 Verdict
          </label>
          <select
            id="v2-verdict"
            value={t.v2_verdict}
            onChange={(e) => updateTrace(i, { v2_verdict: e.target.value })}
            className="ds-input w-full" data-oid="8c9c00e8a9" data-oid-text-editable="false" data-oid-text-source="element:option|element:option|element:option|element:option|element:option|expression:a083f26be052"
          >
            <option value="" data-oid="d1af126283">— select —</option>
            <option value="Fixed" data-oid="a08ae387dd">Fixed</option>
            <option value="Same" data-oid="d59e9b78fe">Same</option>
            <option value="New problem" data-oid="639dfef13f">New problem</option>
            <option value="Control held" data-oid="dbf3b49225">Control held</option>
            {t.v2_verdict && !["Fixed", "Same", "New problem", "Control held"].includes(t.v2_verdict) && (
              <option value={t.v2_verdict} data-oid="4d18c75ef9">{t.v2_verdict}</option>
            )}
          </select>
        </div>
      </div>

      {t.note.trim() && (
        <p className="type-label break-words rounded-md border border-foreground bg-muted px-ds-md py-ds-sm text-muted-foreground" data-oid="e2b898e320" data-oid-text-editable="false" data-oid-text-source="text|expression:0f1acb2c9119">
          v1 note: {t.note}
        </p>
      )}

      <div className="grid items-start gap-ds-md md:grid-cols-2" data-oid="cb0c4a73ef">
        <article className="flex min-w-0 flex-col rounded-md border border-foreground bg-card" data-oid="2b439e6b25">
          <h3 className="type-caption border-b border-border px-ds-md py-ds-sm uppercase text-muted-foreground" data-oid="35455636af">V1 Output</h3>
          <p className="type-body min-w-0 whitespace-pre-wrap p-ds-md text-card-foreground [overflow-wrap:anywhere]" data-oid="2eb7480981">
            {t.output || "(empty)"}
          </p>
        </article>
        <article className="flex min-w-0 flex-col rounded-md border border-foreground bg-card" data-oid="0c72b51ebc">
          <h3 className="type-caption border-b border-border px-ds-md py-ds-sm uppercase text-accent-foreground" data-oid="2292a8b8e3">V2 Output</h3>
          <p className="type-body min-w-0 whitespace-pre-wrap p-ds-md text-card-foreground [overflow-wrap:anywhere]" data-oid="cec4174387">
            {t.v2_output}
          </p>
        </article>
      </div>

      {t.v2_verdict === "Control held" && (
        <p className="type-caption text-muted-foreground" data-oid="06bab107f8">Control held: the trace was OK in v1 and is still OK in v2.</p>
      )}

      <nav className="flex items-center justify-between gap-ds-md" aria-label="Compare navigation" data-oid="825e3de893">
        <button
          type="button"
          className="ds-button ds-button-secondary"
          onClick={() => setCompareIndex(ci - 1)}
          disabled={ci === 0} data-oid="d11561be5f"
        >
          <ChevronLeft className="size-4" aria-hidden data-oid="d87e191d22" />
          Previous
        </button>
        <output className="type-label text-foreground" aria-live="polite" data-oid="6e5d342353" data-oid-text-editable="false" data-oid-text-source="expression:40998c43e0e5|text|expression:5a537e209151">
          {ci + 1} / {total}
        </output>
        <button
          type="button"
          className="ds-button ds-button-primary"
          onClick={() => setCompareIndex(ci + 1)}
          disabled={ci === total - 1} data-oid="6a4ad90355"
        >
          Next
          <ChevronRight className="size-4" aria-hidden data-oid="adb0d24af5" />
        </button>
      </nav>
    </section>
  )
}
