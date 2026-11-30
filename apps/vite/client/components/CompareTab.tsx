import type { TraceStore } from "../lib/useTraceStore"
import { VERDICTS } from "../lib/traces"

export function CompareTab({ store }: { store: TraceStore }) {
  const { data, updateTrace } = store
  const items = data.traces.map((t, i) => ({ t, i })).filter(({ t }) => t.v2_output.trim())
  const fixed = items.filter(({ t }) => t.v2_verdict === "Fixed").length
  const same = items.filter(({ t }) => t.v2_verdict === "Same").length
  const newProblem = items.filter(({ t }) => t.v2_verdict === "New problem").length
  const unrated = items.length - fixed - same - newProblem

  if (items.length === 0) {
    return (
      <section className="flex flex-col items-center gap-ds-sm rounded-lg border border-dashed border-border px-ds-lg py-ds-3xl" data-oid="9222d0b815" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
        <h2 className="type-heading text-foreground" data-oid="a1c5281f87">Nothing to compare</h2>
        <p className="type-body max-w-md text-center text-muted-foreground" data-oid="0724837127">
          Traces appear here when their v2_output column has a value. Add it to your CSV and import again.
        </p>
      </section>
    )
  }

  return (
    <section className="flex flex-col gap-ds-lg" aria-label="Compare v1 and v2" data-oid="fb6bc70584" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="flex flex-wrap items-end justify-between gap-ds-md" data-oid="41de205dfc">
        <div className="flex flex-col gap-ds-xs" data-oid="9d3a7898c1">
          <h2 className="type-heading text-foreground" data-oid="7cea3dbf41">Compare v1 and v2</h2>
          <p className="type-body text-muted-foreground" data-oid="18d598ffdd" data-oid-text-editable="false" data-oid-text-source="expression:06f47f004d5f|text">{items.length} traces have a v2 output.</p>
        </div>
        <dl className="flex flex-wrap gap-ds-sm" data-oid="2d8e89c699">
          <div className="flex items-center gap-ds-sm rounded-md border border-border px-ds-md py-ds-xs" data-oid="7b063af8e9">
            <dt className="type-label text-muted-foreground" data-oid="67f41d5790">Fixed</dt>
            <dd className="type-caption text-foreground" data-oid="af6dabe7e8">{fixed}</dd>
          </div>
          <div className="flex items-center gap-ds-sm rounded-md border border-border px-ds-md py-ds-xs" data-oid="f51a9c4eed">
            <dt className="type-label text-muted-foreground" data-oid="e4cd766ae4">Same</dt>
            <dd className="type-caption text-foreground" data-oid="e93fce772e">{same}</dd>
          </div>
          <div className="flex items-center gap-ds-sm rounded-md border border-border px-ds-md py-ds-xs" data-oid="9eff998e94">
            <dt className="type-label text-muted-foreground" data-oid="f6bc5938da">New problem</dt>
            <dd className="type-caption text-foreground" data-oid="c6b95d4d92">{newProblem}</dd>
          </div>
          <div className="flex items-center gap-ds-sm rounded-md border border-border px-ds-md py-ds-xs" data-oid="6859712c5a">
            <dt className="type-label text-muted-foreground" data-oid="21eb65039c">Not rated</dt>
            <dd className="type-caption text-foreground" data-oid="2711b5b507">{unrated}</dd>
          </div>
        </dl>
      </div>

      <ul className="flex flex-col gap-ds-lg" data-oid="9440f09ad1">
        {items.map(({ t, i }, index) => (
          <li key={index} className="rounded-lg border border-border bg-card" data-oid="8cf0373333" data-oid-shared="true" data-oid-instance-targetable="true">
            <div className="flex flex-wrap items-start justify-between gap-ds-md border-b border-border px-ds-lg py-ds-md" data-oid="9a31e1b2f9" data-oid-shared="true" data-oid-instance-targetable="true">
              <div className="flex min-w-0 flex-col gap-ds-xs" data-oid="29067c4f51" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="element:p|element:h3|expression:da5523af75a8">
                <p className="flex flex-wrap items-center gap-ds-sm" data-oid="a3cdae0980" data-oid-shared="true" data-oid-instance-targetable="true">
                  <span
                    data-status={t.status}
                    className="type-caption rounded-sm bg-muted px-ds-sm py-ds-xs text-muted-foreground data-[status=Issue]:bg-destructive data-[status=Issue]:text-destructive-foreground data-[status=Minor]:bg-warning data-[status=Minor]:text-warning-foreground data-[status=OK]:bg-success data-[status=OK]:text-success-foreground" data-oid="02f02dadec" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="text|expression:b233ad6ffe07"
                  >
                    v1 {t.status || "Unrated"}
                  </span>
                  <span className="type-caption text-foreground" data-oid="a6bdda3360" data-oid-shared="true" data-oid-instance-targetable="true">{t.id}</span>
                  <span className="type-caption text-muted-foreground" data-oid="6ffb8e6262" data-oid-shared="true" data-oid-instance-targetable="true">{t.model}</span>
                </p>
                <h3 className="type-body break-words text-foreground" data-oid="defc91b0be" data-oid-shared="true" data-oid-instance-targetable="true">{t.scenario || "No scenario provided."}</h3>
                {t.note && <p className="type-label break-words text-muted-foreground" data-oid="4c502738c1" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="text|expression:0f1acb2c9119">v1 note: {t.note}</p>}
              </div>
              <div className="ds-field w-52 shrink-0" data-oid="1e9aa2db0e" data-oid-shared="true" data-oid-instance-targetable="true">
                <label htmlFor={`verdict-${i}`} className="ds-field-label" data-oid="801084bb0f" data-oid-shared="true" data-oid-instance-targetable="true">
                  v2 verdict
                </label>
                <select
                  id={`verdict-${i}`}
                  value={t.v2_verdict}
                  onChange={(e) => updateTrace(i, { v2_verdict: e.target.value })}
                  className="ds-input w-full" data-oid="580146221e" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="element:option|expression:394cbe1e0a8b|expression:d7fa902a8b94"
                >
                  <option value="" data-oid="1ebb7c9fef" data-oid-shared="true" data-oid-instance-targetable="true">Choose…</option>
                  {VERDICTS.map((v, vi) => (
                    <option key={vi} value={v} data-oid="9ee296fc2b" data-oid-shared="true">
                      {v}
                    </option>
                  ))}
                  {t.v2_verdict && !(VERDICTS as readonly string[]).includes(t.v2_verdict) && (
                    <option value={t.v2_verdict} data-oid="e95a442cdd" data-oid-shared="true">{t.v2_verdict}</option>
                  )}
                </select>
              </div>
            </div>
            <details className="border-b border-border px-ds-lg py-ds-sm" data-oid="ac625db0fd" data-oid-shared="true" data-oid-instance-targetable="true">
              <summary className="type-label cursor-pointer text-muted-foreground hover:text-foreground" data-oid="6e5aa35cce" data-oid-shared="true" data-oid-instance-targetable="true">Show input</summary>
              <p className="type-body mt-ds-sm whitespace-pre-wrap break-words text-foreground" data-oid="d4b7bf86e9" data-oid-shared="true" data-oid-instance-targetable="true">{t.input || "(empty)"}</p>
            </details>
            <div className="grid md:grid-cols-2" data-oid="3cfbcfb3fc" data-oid-shared="true" data-oid-instance-targetable="true">
              <div className="min-w-0 border-border p-ds-lg md:border-r" data-oid="9039e24f5f" data-oid-shared="true" data-oid-instance-targetable="true">
                <h4 className="type-label text-muted-foreground" data-oid="688a08c42b" data-oid-shared="true" data-oid-instance-targetable="true">v1 output</h4>
                <p className="type-body mt-ds-sm whitespace-pre-wrap break-words text-card-foreground" data-oid="3cebe120f2" data-oid-shared="true" data-oid-instance-targetable="true">
                  {t.output || "(empty)"}
                </p>
              </div>
              <div className="min-w-0 border-t border-border p-ds-lg md:border-t-0" data-oid="1f4a238037" data-oid-shared="true" data-oid-instance-targetable="true">
                <h4 className="type-label text-primary" data-oid="03d1873e9e" data-oid-shared="true" data-oid-instance-targetable="true">v2 output</h4>
                <p className="type-body mt-ds-sm whitespace-pre-wrap break-words text-card-foreground" data-oid="1f5c303882" data-oid-shared="true" data-oid-instance-targetable="true">{t.v2_output}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
