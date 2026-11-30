import { FileSpreadsheet } from "lucide-react"
import { COLUMNS } from "../lib/traces"

type Props = {
  onImportClick: () => void
  onLoadSample: () => void
}

export function EmptyState({ onImportClick, onLoadSample }: Props) {
  return (
    <section className="mx-auto grid max-w-5xl gap-ds-2xl py-ds-3xl md:grid-cols-[1.2fr_1fr]" data-oid="2aa29ae871" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="flex flex-col gap-ds-lg" data-oid="0fa15afb72">
        <FileSpreadsheet className="size-8 text-primary" aria-hidden data-oid="1cad5098b1" />
        <h2 className="type-display text-foreground" data-oid="80709d23db">Review AI traces one at a time.</h2>
        <p className="type-body max-w-xl text-muted-foreground" data-oid="d1fd8f0dce">
          Load a CSV of model inputs and outputs, mark each one OK, Minor or Issue, and note the first upstream error.
          Everything stays in this browser — export a CSV any time so nothing is lost.
        </p>
        <div className="flex flex-wrap gap-ds-sm" data-oid="54c3678179">
          <button type="button" className="ds-button ds-button-primary" onClick={onImportClick} data-oid="a0790f46f8">
            Import CSV
          </button>
          <button type="button" className="ds-button ds-button-secondary" onClick={onLoadSample} data-oid="974f93e280">
            Load sample traces
          </button>
        </div>
      </div>
      <div className="rounded-lg border border-border bg-muted p-ds-lg" data-oid="34dd41cbc3">
        <h3 className="type-label text-foreground" data-oid="1094155bd8">Expected columns</h3>
        <p className="type-body mt-ds-xs text-muted-foreground" data-oid="ad819e4ae0">Any of these may be missing. Extra columns are kept on export.</p>
        <ul className="mt-ds-md flex flex-wrap gap-ds-xs" data-oid="c3e605498f">
          {COLUMNS.map((c, index) => (
            <li
              key={index}
              className="type-caption rounded-sm border border-border bg-background px-ds-sm py-ds-xs text-foreground" data-oid="efb2ab0a1e" data-oid-shared="true" data-oid-instance-targetable="true"
            >
              {c}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
