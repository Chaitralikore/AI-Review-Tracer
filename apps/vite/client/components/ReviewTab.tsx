import { useEffect, useRef, useState } from "react"
import { AlertCircle, ChevronLeft, ChevronRight } from "lucide-react"
import { CAUSES, MIN_NOTE_WORDS, wordCount } from "../lib/traces"
import type { TraceStore } from "../lib/useTraceStore"

export function ReviewTab({ store }: { store: TraceStore }) {
  const { data, updateTrace, setIndex } = store
  const total = data.traces.length
  const index = Math.max(0, Math.min(data.index, total - 1))
  const trace = data.traces[index]
  const noteRef = useRef<HTMLTextAreaElement>(null)
  const [blocked, setBlocked] = useState(false)

  useEffect(() => {
    setBlocked(false)
  }, [index])

  if (!trace) return null

  const flagged = trace.status === "Minor" || trace.status === "Issue"
  const words = wordCount(trace.note)
  const noteInvalid = flagged && words < MIN_NOTE_WORDS
  const annotated = data.traces.filter((t) => t.status).length
  const causeKnown = (CAUSES as readonly string[]).includes(trace.cause) || !trace.cause
  const categoryKnown = data.categories.includes(trace.category) || !trace.category

  const go = (delta: number) => {
    if (noteInvalid) {
      setBlocked(true)
      noteRef.current?.focus()
      return
    }
    setIndex(index + delta)
  }

  const setStatus = (s: string) => {
    const next = trace.status === s ? "" : s
    if (next === "Minor" || next === "Issue") updateTrace(index, { status: next })
    else updateTrace(index, { status: next, category: "" })
  }

  return (
    <section className="flex flex-col gap-ds-lg" aria-label="Review trace" data-oid="369ebc49d1" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="flex flex-wrap items-end justify-between gap-ds-md" data-oid="6e9dd120ae">
        <div className="flex flex-col gap-ds-xs" data-oid="6e4219bb97">
          <p className="type-caption text-muted-foreground" data-oid="8c841f6fe5" data-oid-text-editable="false" data-oid-text-source="expression:bf40af4bf8a8|text|expression:5a537e209151|text">
            {annotated} of {total} annotated
          </p>
          <h2 className="type-heading text-foreground" data-oid="6c3a26f706" data-oid-text-editable="false" data-oid-text-source="text|expression:e0eb03ee3065|text|expression:5a537e209151">
            Trace {index + 1} of {total}
          </h2>
        </div>
        <dl className="flex flex-wrap items-center gap-ds-sm" data-oid="91059b4e05">
          <div className="flex items-center gap-ds-xs rounded-sm border border-border px-ds-sm py-ds-xs" data-oid="72f79449a0">
            <dt className="type-caption text-muted-foreground" data-oid="2711c657c8">id</dt>
            <dd className="type-caption text-foreground" data-oid="e75354287c">{trace.id || "—"}</dd>
          </div>
          <div className="flex items-center gap-ds-xs rounded-sm border border-border px-ds-sm py-ds-xs" data-oid="d82e4b9492">
            <dt className="type-caption text-muted-foreground" data-oid="4b0842a5ad">model</dt>
            <dd className="type-caption text-foreground" data-oid="b331c06e79">{trace.model || "—"}</dd>
          </div>
          <div className="flex items-center gap-ds-xs rounded-sm border border-border px-ds-sm py-ds-xs" data-oid="f08d5c3e25">
            <dt className="type-caption text-muted-foreground" data-oid="5ab36d10c0">thinking</dt>
            <dd className="type-caption text-foreground" data-oid="076a5ffd16">{trace.thinking_level || "—"}</dd>
          </div>
          <div className="flex items-center gap-ds-xs rounded-sm border border-border px-ds-sm py-ds-xs" data-oid="8fb6b15e43">
            <dt className="type-caption text-muted-foreground" data-oid="edf25b16c8">prompt</dt>
            <dd className="type-caption text-foreground" data-oid="3869fb4d17">{trace.prompt_version || "—"}</dd>
          </div>
        </dl>
        <div className="flex items-center gap-ds-sm" data-oid="ec4cb99313">
          <button
            type="button"
            className="ds-button ds-button-secondary"
            onClick={() => go(-1)}
            disabled={index === 0} data-oid="c28c0ffe2a"
          >
            <ChevronLeft className="size-4" aria-hidden data-oid="8c948c510d" />
            Previous
          </button>
          <output className="type-caption min-w-16 text-center text-muted-foreground" aria-live="polite" data-oid="accd86df41" data-oid-text-editable="false" data-oid-text-source="expression:e0eb03ee3065|text|expression:5a537e209151">
            {index + 1} / {total}
          </output>
          <button
            type="button"
            className="ds-button ds-button-primary"
            onClick={() => go(1)}
            disabled={index === total - 1} data-oid="700605f80a"
          >
            Next
            <ChevronRight className="size-4" aria-hidden data-oid="b58ed2ec00" />
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-muted px-ds-lg py-ds-md" data-oid="62151535ef">
        <h3 className="type-label text-muted-foreground" data-oid="cedef40a5a">Scenario</h3>
        <p className="type-body mt-ds-xs whitespace-pre-wrap break-words text-foreground" data-oid="df8d6135de">
          {trace.scenario || "No scenario provided."}
        </p>
      </div>

      <div className="grid items-start gap-ds-lg lg:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_360px]" data-oid="5decb2c32e">
        <article className="flex min-w-0 flex-col rounded-lg border border-border bg-card" data-oid="0bc907fd79">
          <div className="flex items-center justify-between border-b border-border px-ds-md py-ds-sm" data-oid="8b020d6e0f">
            <h3 className="type-label text-foreground" data-oid="29b66e25bd">Input</h3>
            <span className="type-caption text-muted-foreground" data-oid="08323aa7af" data-oid-text-editable="false" data-oid-text-source="expression:d2bc0f13713e|text">{trace.input.length} chars</span>
          </div>
          <p className="type-body min-w-0 whitespace-pre-wrap break-words p-ds-md text-card-foreground" data-oid="2762dd9016">
            {trace.input || "(empty)"}
          </p>
        </article>

        <article className="flex min-w-0 flex-col rounded-lg border border-border bg-card" data-oid="cae4676fbe">
          <div className="flex items-center justify-between border-b border-border px-ds-md py-ds-sm" data-oid="5db5f7173e">
            <h3 className="type-label text-foreground" data-oid="3e665f5ecc">Output</h3>
            <span className="type-caption text-muted-foreground" data-oid="a89aa373fe" data-oid-text-editable="false" data-oid-text-source="expression:c71ace8cbddb|text">{trace.output.length} chars</span>
          </div>
          <p className="type-body min-w-0 whitespace-pre-wrap break-words p-ds-md text-card-foreground" data-oid="9d1808153f">
            {trace.output || "(empty)"}
          </p>
        </article>

        <aside className="flex flex-col gap-ds-lg rounded-lg border border-border bg-card p-ds-lg lg:col-span-2 xl:sticky xl:top-32 xl:col-span-1" data-oid="892fa670e4" data-oid-text-editable="false" data-oid-text-source="element:fieldset|element:div|expression:b22380c8cdfd|element:div">
          <fieldset className="flex flex-col gap-ds-sm" data-oid="56532fa9f7">
            <legend className="type-label mb-ds-sm text-foreground" data-oid="134866033b">Status</legend>
            <div className="flex gap-ds-sm" data-oid="7c8c32159a">
              <button
                type="button"
                aria-pressed={trace.status === "OK"}
                onClick={() => setStatus("OK")}
                className="ds-button ds-button-secondary flex-1 aria-pressed:border-success aria-pressed:bg-success aria-pressed:text-success-foreground" data-oid="afa0c21a1f"
              >
                OK
              </button>
              <button
                type="button"
                aria-pressed={trace.status === "Minor"}
                onClick={() => setStatus("Minor")}
                className="ds-button ds-button-secondary flex-1 aria-pressed:border-warning aria-pressed:bg-warning aria-pressed:text-warning-foreground" data-oid="673e3ba46a"
              >
                Minor
              </button>
              <button
                type="button"
                aria-pressed={trace.status === "Issue"}
                onClick={() => setStatus("Issue")}
                className="ds-button ds-button-secondary flex-1 aria-pressed:border-destructive aria-pressed:bg-destructive aria-pressed:text-destructive-foreground" data-oid="c96857384b"
              >
                Issue
              </button>
            </div>
          </fieldset>

          <div className="ds-field" data-oid="4104388e2b">
            <label htmlFor="trace-note" className="ds-field-label" data-oid="8bb9cd9c21">
              Note
            </label>
            <textarea
              id="trace-note"
              ref={noteRef}
              value={trace.note}
              onChange={(e) => updateTrace(index, { note: e.target.value })}
              placeholder="First upstream error only. Be specific."
              rows={6}
              aria-invalid={blocked && noteInvalid}
              aria-describedby="trace-note-help"
              className="ds-input w-full resize-y aria-invalid:border-destructive" data-oid="3148b728cd"
            />
            <div id="trace-note-help" className="flex items-start justify-between gap-ds-sm" data-oid="2d40631d0f" data-oid-text-editable="false" data-oid-text-source="expression:c3e8dcf14096|element:span">
              {noteInvalid ? (
                <p
                  data-blocked={blocked}
                  className="type-label flex items-center gap-ds-xs text-muted-foreground data-[blocked=true]:text-destructive" data-oid="1d2367dc52" data-oid-text-editable="false"
                >
                  <AlertCircle className="size-3.5 shrink-0" aria-hidden data-oid="48b9d64b82" />
                  {trace.status} needs a note of at least {MIN_NOTE_WORDS} words.
                </p>
              ) : (
                <p className="type-label text-muted-foreground" data-oid="ea1a61f8b9">Describe only the first thing that went wrong.</p>
              )}
              <span className="type-caption shrink-0 text-muted-foreground" data-oid="945c6597b2" data-oid-text-editable="false" data-oid-text-source="expression:efb893611e6f|text">{words} words</span>
            </div>
          </div>

          {flagged && (
            <div className="ds-field" data-oid="3dc46acd6a">
              <label htmlFor="trace-category" className="ds-field-label" data-oid="d927f39c7c">
                Category
              </label>
              <select
                id="trace-category"
                value={trace.category}
                onChange={(e) => updateTrace(index, { category: e.target.value })}
                className="ds-input w-full" data-oid="614501884c" data-oid-text-editable="false" data-oid-text-source="element:option|expression:19843ecd33a7|expression:d43f7d904345"
              >
                <option value="" data-oid="b743d89dae">Choose a category</option>
                {data.categories.map((c, i) => (
                  <option key={i} value={c} data-oid="45412cbdd4" data-oid-shared="true" data-oid-instance-targetable="true">
                    {c}
                  </option>
                ))}
                {!categoryKnown && <option value={trace.category} data-oid="946b47bc40">{trace.category}</option>}
              </select>
            </div>
          )}

          <div className="ds-field" data-oid="37a39192af">
            <label htmlFor="trace-cause" className="ds-field-label" data-oid="440f05077b">
              Cause
            </label>
            <select
              id="trace-cause"
              value={trace.cause}
              onChange={(e) => updateTrace(index, { cause: e.target.value })}
              className="ds-input w-full" data-oid="7271119871" data-oid-text-editable="false" data-oid-text-source="element:option|element:option|element:option|element:option|expression:0b79f0a40636"
            >
              <option value="" data-oid="b1ea70e8da">Choose a cause</option>
              <option value="Prompt gap" data-oid="e6d32ec426">Prompt gap</option>
              <option value="Model" data-oid="4a92fcc13d">Model</option>
              <option value="Unclear" data-oid="09cee24628">Unclear</option>
              {!causeKnown && <option value={trace.cause} data-oid="1acadcfe06">{trace.cause}</option>}
            </select>
          </div>
        </aside>
      </div>
    </section>
  )
}
