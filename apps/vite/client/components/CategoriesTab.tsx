import { useMemo, useState, type FormEvent } from "react"
import { Check, ClipboardCopy, Pencil, Plus, Trash2, X } from "lucide-react"
import { NONE_CATEGORY, buildCategorizationPrompt, copyText, isFlagged } from "../lib/traces"
import type { TraceStore } from "../lib/useTraceStore"

const UNCATEGORIZED = "__uncategorized__"

type Props = { store: TraceStore; onOpenTrace: (index: number) => void }

export function CategoriesTab({ store, onOpenTrace }: Props) {
  const { data, addCategory, renameCategory, deleteCategory } = store
  const [selected, setSelected] = useState<string>(data.categories[0] ?? NONE_CATEGORY)
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState("")
  const [newName, setNewName] = useState("")
  const [error, setError] = useState("")
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle")

  const counts = useMemo(() => {
    const m = new Map<string, number>()
    data.traces.forEach((t) => {
      if (t.category) m.set(t.category, (m.get(t.category) ?? 0) + 1)
    })
    return m
  }, [data.traces])

  const uncategorizedCount = data.traces.filter((t) => isFlagged(t) && !t.category).length
  const noteCount = data.traces.filter((t) => t.note.trim()).length

  const activeSelected =
    selected === UNCATEGORIZED || data.categories.includes(selected) ? selected : data.categories[0]
  const listed = data.traces
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => (activeSelected === UNCATEGORIZED ? isFlagged(t) && !t.category : t.category === activeSelected))

  const submitNew = (e: FormEvent) => {
    e.preventDefault()
    const err = addCategory(newName)
    setError(err ?? "")
    if (!err) {
      setSelected(newName.trim())
      setNewName("")
    }
  }

  const submitRename = (e: FormEvent, from: string) => {
    e.preventDefault()
    const err = renameCategory(from, draft)
    setError(err ?? "")
    if (!err) {
      if (selected === from) setSelected(draft.trim())
      setEditing(null)
    }
  }

  const remove = (name: string) => {
    const n = counts.get(name) ?? 0
    if (n > 0 && !window.confirm(`Delete "${name}"? ${n} trace(s) will become uncategorized.`)) return
    deleteCategory(name)
  }

  const copyPrompt = async () => {
    const ok = await copyText(buildCategorizationPrompt(data.traces, data.categories))
    setCopyState(ok ? "ok" : "fail")
    window.setTimeout(() => setCopyState("idle"), 2500)
  }

  return (
    <section className="grid items-start gap-ds-xl lg:grid-cols-[420px_minmax(0,1fr)]" aria-label="Categories" data-oid="aaf5e392d4" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="flex flex-col gap-ds-lg rounded-lg border border-border bg-card p-ds-lg" data-oid="d822f93e03" data-oid-text-editable="false" data-oid-text-source="element:div|element:form|expression:2178bff5fb9e|element:ul|element:div">
        <div className="flex flex-col gap-ds-xs" data-oid="f5bf3fa988">
          <h2 className="type-heading text-foreground" data-oid="3ec6b95fa5">Categories</h2>
          <p className="type-body text-muted-foreground" data-oid="bb0d10d378">Group Minor and Issue notes by their first upstream error.</p>
        </div>

        <form onSubmit={submitNew} className="flex gap-ds-sm" data-oid="00883b8471">
          <label htmlFor="new-category" className="sr-only" data-oid="2da0d79521">
            New category name
          </label>
          <input
            id="new-category"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New category name"
            className="ds-input min-w-0 flex-1" data-oid="77d3c4a9da"
          />
          <button type="submit" className="ds-button ds-button-secondary" data-oid="5aba9673c2">
            <Plus className="size-4" aria-hidden data-oid="8f08320644" />
            Add
          </button>
        </form>
        {error && <p className="type-label -mt-ds-sm text-destructive" data-oid="ea3c930c0c">{error}</p>}

        <ul className="ds-listbox px-ds-xs" data-oid="129811205a" data-oid-text-editable="false" data-oid-text-source="expression:1f8c8e82342f|element:li">
          {data.categories.map((c, index) => (
            <li key={index} className="flex items-center gap-ds-xs" data-oid="22c9be0a17" data-oid-shared="true" data-oid-instance-targetable="true">
              {editing === c ? (
                <form onSubmit={(e) => submitRename(e, c)} className="flex flex-1 items-center gap-ds-xs" data-oid="874f195c07" data-oid-shared="true">
                  <label htmlFor={`rename-${index}`} className="sr-only" data-oid="7998c6bcff" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="text|expression:84a516841ba7">
                    Rename {c}
                  </label>
                  <input
                    id={`rename-${index}`}
                    autoFocus
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    className="ds-input min-h-9 min-w-0 flex-1 py-ds-xs" data-oid="f0ae9cd249" data-oid-shared="true"
                  />
                  <button type="submit" aria-label="Save name" className="rounded-md p-ds-xs text-foreground hover:bg-muted" data-oid="f780955ac1" data-oid-shared="true">
                    <Check className="size-4" aria-hidden data-oid="7c38445fed" data-oid-shared="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Cancel rename"
                    className="rounded-md p-ds-xs text-muted-foreground hover:bg-muted"
                    onClick={() => setEditing(null)} data-oid="bf256177ae" data-oid-shared="true"
                  >
                    <X className="size-4" aria-hidden data-oid="1b43448383" data-oid-shared="true" />
                  </button>
                </form>
              ) : (
                <>
                  <button
                    type="button"
                    aria-pressed={activeSelected === c}
                    onClick={() => setSelected(c)}
                    className="ds-listbox-option flex flex-1 items-center justify-between gap-ds-sm aria-pressed:bg-accent aria-pressed:text-accent-foreground" data-oid="8aa4e4e8ce" data-oid-shared="true"
                  >
                    <span className="min-w-0 break-words" data-oid="136eada437" data-oid-shared="true">{c}</span>
                    <span className="type-caption shrink-0 rounded-sm bg-muted px-ds-sm py-ds-xs text-muted-foreground" data-oid="8b05d3472d" data-oid-shared="true">
                      {counts.get(c) ?? 0}
                    </span>
                  </button>
                  {c !== NONE_CATEGORY && (
                    <>
                      <button
                        type="button"
                        aria-label={`Rename ${c}`}
                        className="rounded-md p-ds-xs text-muted-foreground hover:bg-muted hover:text-foreground"
                        onClick={() => {
                          setEditing(c)
                          setDraft(c)
                          setError("")
                        }} data-oid="32c869cf03" data-oid-shared="true"
                      >
                        <Pencil className="size-3.5" aria-hidden data-oid="8c51ba0116" data-oid-shared="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${c}`}
                        className="rounded-md p-ds-xs text-muted-foreground hover:bg-muted hover:text-destructive"
                        onClick={() => remove(c)} data-oid="79bfbed8a6" data-oid-shared="true"
                      >
                        <Trash2 className="size-3.5" aria-hidden data-oid="177e29194f" data-oid-shared="true" />
                      </button>
                    </>
                  )}
                </>
              )}
            </li>
          ))}
          <li className="mt-ds-xs flex items-center border-t border-border pt-ds-xs" data-oid="ef7e1d49aa">
            <button
              type="button"
              aria-pressed={activeSelected === UNCATEGORIZED}
              onClick={() => setSelected(UNCATEGORIZED)}
              className="ds-listbox-option flex flex-1 items-center justify-between gap-ds-sm text-muted-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground" data-oid="6d8f0582b5"
            >
              <span data-oid="c1ade87f73">Flagged, not yet categorized</span>
              <span className="type-caption rounded-sm bg-muted px-ds-sm py-ds-xs text-muted-foreground" data-oid="d9b1160990">
                {uncategorizedCount}
              </span>
            </button>
          </li>
        </ul>

        <div className="flex flex-col gap-ds-sm border-t border-border pt-ds-lg" data-oid="ea27174a8d">
          <button type="button" className="ds-button ds-button-primary w-full" onClick={copyPrompt} disabled={noteCount === 0} data-oid="27341f6aa9" data-oid-text-editable="false" data-oid-text-source="expression:6ca68028367d|expression:f45dac0cee56">
            {copyState === "ok" ? <Check className="size-4" aria-hidden data-oid="45d918cd5f" /> : <ClipboardCopy className="size-4" aria-hidden data-oid="e662bc5ca5" />}
            {copyState === "ok" ? "Copied to clipboard" : "Copy categorization prompt"}
          </button>
          <p className="type-label text-muted-foreground" aria-live="polite" data-oid="f1b3d614f9">
            {copyState === "fail"
              ? "Couldn't access the clipboard. Check browser permissions and try again."
              : `Includes all ${noteCount} notes and the category list. Paste it into any AI chat.`}
          </p>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-ds-md" data-oid="b619d8fc93" data-oid-text-editable="false" data-oid-text-source="element:div|expression:3a7eaea551a9">
        <div className="flex items-baseline justify-between gap-ds-md" data-oid="7fa99363d5">
          <h3 className="type-heading break-words text-foreground" data-oid="75d3afbd15">
            {activeSelected === UNCATEGORIZED ? "Flagged, not yet categorized" : activeSelected}
          </h3>
          <p className="type-caption shrink-0 text-muted-foreground" data-oid="4e96c2a154" data-oid-text-editable="false" data-oid-text-source="expression:8395723e0d38|text">{listed.length} traces</p>
        </div>
        {listed.length === 0 ? (
          <p className="type-body rounded-lg border border-dashed border-border px-ds-lg py-ds-xl text-center text-muted-foreground" data-oid="06aa38b92d">
            No traces in this category yet.
          </p>
        ) : (
          <ul className="flex flex-col gap-ds-sm" data-oid="6ed89c3734">
            {listed.map(({ t, i }, index) => (
              <li key={index} data-oid="1127e6ea1e" data-oid-shared="true" data-oid-instance-targetable="true">
                <button
                  type="button"
                  onClick={() => onOpenTrace(i)}
                  className="flex w-full flex-col gap-ds-xs rounded-lg border border-border bg-card px-ds-lg py-ds-md text-left transition-colors hover:border-ring" data-oid="01590407b2" data-oid-shared="true" data-oid-instance-targetable="true"
                >
                  <span className="flex flex-wrap items-center gap-ds-sm" data-oid="ec48b922e8" data-oid-shared="true" data-oid-instance-targetable="true">
                    <span
                      data-status={t.status}
                      className="type-caption rounded-sm bg-muted px-ds-sm py-ds-xs text-muted-foreground data-[status=Issue]:bg-destructive data-[status=Issue]:text-destructive-foreground data-[status=Minor]:bg-warning data-[status=Minor]:text-warning-foreground data-[status=OK]:bg-success data-[status=OK]:text-success-foreground" data-oid="2fae90c308" data-oid-shared="true" data-oid-instance-targetable="true"
                    >
                      {t.status || "Unrated"}
                    </span>
                    <span className="type-caption text-foreground" data-oid="a512de67ba" data-oid-shared="true" data-oid-instance-targetable="true">{t.id}</span>
                    <span className="type-caption text-muted-foreground" data-oid="7cb0d2d77a" data-oid-shared="true" data-oid-instance-targetable="true">
                      {[t.model, t.cause].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <span className="type-body whitespace-pre-wrap break-words text-foreground" data-oid="df4ae73d4c" data-oid-shared="true" data-oid-instance-targetable="true">
                    {t.note || "No note yet."}
                  </span>
                  <span className="type-label break-words text-muted-foreground" data-oid="d1c3a4801f" data-oid-shared="true" data-oid-instance-targetable="true">{t.scenario}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
