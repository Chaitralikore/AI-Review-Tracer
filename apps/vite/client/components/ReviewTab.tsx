import { useEffect } from "react"
import { AlertCircle, ChevronLeft, ChevronRight } from "lucide-react"
import { CAUSES, NOTE_MESSAGE, isFlagged, needsNote, wordCount } from "../lib/traces"
import type { TraceStore } from "../lib/useTraceStore"

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  const tag = el.tagName
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable
}

export function ReviewTab({ store }: { store: TraceStore }) {
  const { data, updateTrace, setIndex } = store
  const total = data.traces.length
  const index = Math.max(0, Math.min(data.index, total - 1))
  const trace = data.traces[index]
  const blocked = trace ? needsNote(trace) : false

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || isTypingTarget(e.target)) return
      if (blocked) return
      if (e.key === "ArrowLeft" && index > 0) setIndex(index - 1)
      if (e.key === "ArrowRight" && index < total - 1) setIndex(index + 1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [blocked, index, total, setIndex])

  if (!trace) return null

  const flagged = isFlagged(trace)
  const words = wordCount(trace.note)
  const causeKnown = !trace.cause || (CAUSES as readonly string[]).includes(trace.cause)
  const categoryKnown = !trace.category || data.categories.includes(trace.category)

  const setStatus = (s: string) => {
    const next = trace.status === s ? "" : s
    if (next === "Minor" || next === "Issue") updateTrace(index, { status: next })
    else updateTrace(index, { status: next, category: "" })
  }

  return (
    <section className="flex flex-col gap-ds-lg" aria-label="Review trace" data-oid="c03ff17705" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <ul className="flex flex-wrap items-center gap-ds-sm" aria-label="Trace details" data-oid="5367dbdb73" data-oid-text-editable="false" data-oid-text-source="expression:5cb903b6c09a|expression:7af1503487ff|expression:702c8284e17a|expression:67a4cf7fc3be|expression:316aa4c01ee4">
        {trace.scenario.trim() && (
          <li className="type-caption flex max-w-full gap-ds-xs rounded-sm border border-foreground bg-background px-ds-sm py-ds-xs uppercase text-foreground" data-oid="53a0c54257">
            <span className="shrink-0 text-muted-foreground" data-oid="992e21734a">Scenario</span>
            <span className="break-words" data-oid="7d0fffaa88">{trace.scenario}</span>
          </li>
        )}
        {trace.model.trim() && (
          <li className="type-caption flex gap-ds-xs rounded-sm border border-foreground bg-background px-ds-sm py-ds-xs uppercase text-foreground" data-oid="38b62ffa49">
            <span className="text-muted-foreground" data-oid="968a42075f">Model</span>
            <span data-oid="2711c657c8">{trace.model}</span>
          </li>
        )}
        {trace.thinking_level.trim() && (
          <li className="type-caption flex gap-ds-xs rounded-sm border border-foreground bg-background px-ds-sm py-ds-xs uppercase text-foreground" data-oid="b883ba49b9">
            <span className="text-muted-foreground" data-oid="b331c06e79">Thinking level</span>
            <span data-oid="6f9aa2e945">{trace.thinking_level}</span>
          </li>
        )}
        {trace.prompt_version.trim() && (
          <li className="type-caption flex gap-ds-xs rounded-sm border border-foreground bg-background px-ds-sm py-ds-xs uppercase text-foreground" data-oid="e690ef7a21">
            <span className="text-muted-foreground" data-oid="62560d8499">Prompt version</span>
            <span data-oid="edf25b16c8">{trace.prompt_version}</span>
          </li>
        )}
        {trace.id.trim() && (
          <li className="type-caption flex gap-ds-xs rounded-sm border border-foreground bg-background px-ds-sm py-ds-xs uppercase text-foreground" data-oid="5e0780d55a">
            <span className="text-muted-foreground" data-oid="4e1b3f9457">ID</span>
            <span className="break-words" data-oid="15e62910e1">{trace.id}</span>
          </li>
        )}
      </ul>

      <div className="grid items-start gap-ds-md md:grid-cols-2" data-oid="0a5b5370a1">
        <article className="flex min-w-0 flex-col rounded-md border border-foreground bg-card" data-oid="1d0fc673da">
          <h3 className="type-caption border-b border-foreground px-ds-md py-ds-sm uppercase text-muted-foreground" data-oid="55c892709e">Input</h3>
          <p className="type-body min-w-0 whitespace-pre-wrap p-ds-md font-caption text-card-foreground [overflow-wrap:anywhere]" data-oid="accd86df41">
            {trace.input || "(empty)"}
          </p>
        </article>
        <article className="flex min-w-0 flex-col rounded-md border border-foreground bg-card" data-oid="907f027675">
          <h3 className="type-caption border-b border-foreground px-ds-md py-ds-sm uppercase text-muted-foreground" data-oid="db744ca459">Output</h3>
          <p className="type-body min-w-0 whitespace-pre-wrap p-ds-md font-caption text-card-foreground [overflow-wrap:anywhere]" data-oid="d0471e0d0b">
            {trace.output || "(empty)"}
          </p>
        </article>
      </div>

      <div className="grid gap-ds-lg rounded-md border border-foreground bg-card p-ds-lg lg:grid-cols-[auto_minmax(0,1fr)_240px_200px]" data-oid="4bdf0149e4">
        <fieldset className="flex flex-col gap-ds-xs" data-oid="672fc2997c">
          <legend className="ds-field-label mb-ds-xs" data-oid="f7153fbe82">Status</legend>
          <div className="flex gap-ds-sm" data-oid="4e7d99f01c">
            <button
              type="button"
              aria-pressed={trace.status === "OK"}
              onClick={() => setStatus("OK")}
              className="ds-button ds-button-secondary min-w-20 aria-pressed:border-success aria-pressed:bg-success aria-pressed:text-success-foreground" data-oid="1307394755"
            >
              <span className="size-2 rounded-sm bg-success" aria-hidden data-oid="93d1d416cf" />
              OK
            </button>
            <button
              type="button"
              aria-pressed={trace.status === "Minor"}
              onClick={() => setStatus("Minor")}
              className="ds-button ds-button-secondary min-w-20 aria-pressed:border-warning aria-pressed:bg-warning aria-pressed:text-warning-foreground" data-oid="29b66e25bd"
            >
              <span className="size-2 rounded-sm bg-warning" aria-hidden data-oid="e3bc18eb76" />
              Minor
            </button>
            <button
              type="button"
              aria-pressed={trace.status === "Issue"}
              onClick={() => setStatus("Issue")}
              className="ds-button ds-button-secondary min-w-20 aria-pressed:border-destructive aria-pressed:bg-destructive aria-pressed:text-destructive-foreground" data-oid="17ebb2aa08"
            >
              <span className="size-2 rounded-sm bg-destructive" aria-hidden data-oid="ecb583330b" />
              Issue
            </button>
          </div>
        </fieldset>

        <div className="ds-field min-w-0" data-oid="592726a4cd">
          <label htmlFor="trace-note" className="ds-field-label" data-oid="b942d81fec">
            Note
          </label>
          <textarea
            id="trace-note"
            value={trace.note}
            onChange={(e) => updateTrace(index, { note: e.target.value })}
            placeholder="First upstream error only. Be specific."
            rows={3}
            aria-invalid={blocked}
            aria-describedby="trace-note-help"
            className="ds-input field-sizing-content min-h-24 w-full resize-y aria-invalid:border-destructive" data-oid="061b66fe25"
          />
          <div id="trace-note-help" className="flex items-start justify-between gap-ds-sm" data-oid="2374f6b0ae" data-oid-text-editable="false" data-oid-text-source="expression:f2f82f2605c6|element:span">
            {blocked ? (
              <p className="type-label flex items-center gap-ds-xs text-destructive" role="alert" data-oid="b2fb2f322d" data-oid-text-editable="false">
                <AlertCircle className="size-3.5 shrink-0" aria-hidden data-oid="98e0631d01" />
                {NOTE_MESSAGE}
              </p>
            ) : (
              <p className="type-label text-muted-foreground" data-oid="1c8c18a39d">
                {flagged ? "Note looks good." : "Required for Minor and Issue."}
              </p>
            )}
            <span className="type-caption shrink-0 text-muted-foreground" data-oid="f3b0a2a9cd" data-oid-text-editable="false" data-oid-text-source="expression:efb893611e6f|text">{words} words</span>
          </div>
        </div>

        <div className="ds-field" data-oid="417d845c9c" data-oid-text-editable="false" data-oid-text-source="element:label|expression:af453b5edbae">
          <label htmlFor="trace-category" className="ds-field-label" data-oid="6b351c9817">
            Category
          </label>
          {flagged ? (
            <select
              id="trace-category"
              value={trace.category}
              onChange={(e) => updateTrace(index, { category: e.target.value })}
              className="ds-input w-full" data-oid="5c70c6484d" data-oid-text-editable="false" data-oid-text-source="element:option|expression:2b503422cc60|expression:d4a21f6b2d00"
            >
              <option value="" data-oid="dc7613ea88">— select —</option>
              {data.categories.map((c, i) => (
                <option key={i} value={c} data-oid="17227044e0" data-oid-shared="true" data-oid-instance-targetable="true">
                  {c}
                </option>
              ))}
              {!categoryKnown && <option value={trace.category} data-oid="92822cad25">{trace.category}</option>}
            </select>
          ) : (
            <select id="trace-category" disabled value="" className="ds-input w-full" data-oid="b43f0bf05b">
              <option value="" data-oid="80d83a5723">Only for Minor or Issue</option>
            </select>
          )}
        </div>

        <div className="ds-field" data-oid="bf16157eec">
          <label htmlFor="trace-cause" className="ds-field-label" data-oid="4dc2941422">
            Cause
          </label>
          <select
            id="trace-cause"
            value={trace.cause}
            onChange={(e) => updateTrace(index, { cause: e.target.value })}
            className="ds-input w-full" data-oid="355385e601" data-oid-text-editable="false" data-oid-text-source="element:option|element:option|element:option|element:option|expression:2f98ba24bbe6"
          >
            <option value="" data-oid="765dd5c08f">— select —</option>
            <option value="Prompt gap" data-oid="ad78ce01eb">Prompt gap</option>
            <option value="Model" data-oid="752d76f5e5">Model</option>
            <option value="Unclear" data-oid="3f4125cd41">Unclear</option>
            {!causeKnown && <option value={trace.cause} data-oid="69150d83b8">{trace.cause}</option>}
          </select>
        </div>
      </div>

      <nav className="flex items-center justify-between gap-ds-md" aria-label="Trace navigation" data-oid="2b8cd1ed5a">
        <button
          type="button"
          className="ds-button ds-button-secondary"
          onClick={() => setIndex(index - 1)}
          disabled={index === 0 || blocked} data-oid="21bc1e6a29"
        >
          <ChevronLeft className="size-4" aria-hidden data-oid="37a39192af" />
          Previous
        </button>
        <div className="flex flex-col items-center gap-ds-xs" data-oid="2c8acff4a6">
          <output className="type-label text-foreground" aria-live="polite" data-oid="5b356e8151" data-oid-text-editable="false" data-oid-text-source="expression:e0eb03ee3065|text|expression:5a537e209151">
            {index + 1} / {total}
          </output>
          <p className="type-caption text-muted-foreground" data-oid="771411de29">← → keys work outside the note box</p>
        </div>
        <button
          type="button"
          className="ds-button ds-button-primary"
          onClick={() => setIndex(index + 1)}
          disabled={index === total - 1 || blocked} data-oid="87a8defa1f"
        >
          Next
          <ChevronRight className="size-4" aria-hidden data-oid="aab8abfcd1" />
        </button>
      </nav>
    </section>
  )
}
