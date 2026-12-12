import { useMemo, useState, type FormEvent } from "react"
import { Check, ClipboardCopy, Plus, X } from "lucide-react"
import { NONE_CATEGORY, buildCategorizationPrompt, copyText, isFlagged } from "../lib/traces"
import type { TraceStore } from "../lib/useTraceStore"

type Props = { store: TraceStore; onOpenTrace: (index: number) => void }

const SELECTED_KEY = "ai-review-tracer:selected-category"

export function CategoriesTab({ store, onOpenTrace }: Props) {
  const { data, addCategory, renameCategory, deleteCategory } = store
  const [selected, setSelectedState] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(SELECTED_KEY)
    } catch {
      return null
    }
  })
  const setSelected = (name: string | null) => {
    setSelectedState(name)
    try {
      if (name) window.localStorage.setItem(SELECTED_KEY, name)
      else window.localStorage.removeItem(SELECTED_KEY)
    } catch {
      // ignore
    }
  }
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState("")
  const [newName, setNewName] = useState("")
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)
  const [manualPrompt, setManualPrompt] = useState("")

  const counts = useMemo(() => {
    const m = new Map<string, number>()
    data.traces.forEach((t) => {
      if (t.category) m.set(t.category, (m.get(t.category) ?? 0) + 1)
    })
    return m
  }, [data.traces])

  const flaggedCount = data.traces.filter(isFlagged).length
  const active = selected && data.categories.includes(selected) ? selected : null
  const listed = active
    ? data.traces.map((t, i) => ({ t, i })).filter(({ t }) => t.category === active)
    : []

  const submitNew = (e: FormEvent) => {
    e.preventDefault()
    const err = addCategory(newName)
    setError(err ?? "")
    if (!err) setNewName("")
  }

  const commitRename = (from: string) => {
    const err = renameCategory(from, draft)
    setError(err ?? "")
    if (!err) {
      if (selected === from) setSelected(draft.trim())
      setEditing(null)
    }
  }

  const remove = (name: string) => {
    const n = counts.get(name) ?? 0
    const msg =
      n > 0
        ? `Delete "${name}"? ${n} trace(s) will move to "${NONE_CATEGORY}".`
        : `Delete "${name}"?`
    if (!window.confirm(msg)) return
    deleteCategory(name)
    if (selected === name) setSelected(NONE_CATEGORY)
  }

  const copyPrompt = async () => {
    const prompt = buildCategorizationPrompt(data.traces, data.categories)
    const ok = await copyText(prompt)
    if (ok) {
      setManualPrompt("")
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } else {
      setManualPrompt(prompt)
    }
  }

  return (
    <section className="grid items-start gap-ds-lg lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" aria-label="Categories" data-oid="cd9f9cfa1f" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="flex flex-col gap-ds-lg rounded-md border border-foreground bg-card p-ds-lg" data-oid="e4945edb89" data-oid-text-editable="false" data-oid-text-source="element:div|element:ol|expression:2e31e38abe7c|element:form|element:div">
        <div className="flex flex-col gap-ds-xs" data-oid="7e78ec0707">
          <h2 className="type-heading text-foreground" data-oid="ba4696b2f0">Categories</h2>
          <p className="type-label text-muted-foreground" data-oid="2e80dc1f82">Click a name to view its traces and rename it.</p>
        </div>

        <ol className="flex flex-col gap-ds-xs" data-oid="bd729a20ac">
          {data.categories.map((c, index) => (
            <li
              key={index}
              data-active={active === c}
              className="flex items-center gap-ds-sm rounded-lg border border-transparent px-ds-sm py-ds-xs hover:bg-muted data-[active=true]:border-border data-[active=true]:bg-accent" data-oid="92c6898ec6" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="element:span|expression:02031db1f211|element:button|expression:4ff889ec61f3"
            >
              <span className="type-caption w-6 shrink-0 text-right text-muted-foreground" data-oid="b5d58214df" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:e0eb03ee3065|text">{index + 1}.</span>
              {editing === c ? (
                <form
                  className="flex min-w-0 flex-1"
                  onSubmit={(e) => {
                    e.preventDefault()
                    commitRename(c)
                  }} data-oid="f2aa2b532b" data-oid-shared="true"
                >
                  <label htmlFor={`rename-${index}`} className="sr-only" data-oid="dd4de99a95" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="text|expression:84a516841ba7">
                    Rename {c}
                  </label>
                  <input
                    id={`rename-${index}`}
                    autoFocus
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onBlur={() => commitRename(c)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setEditing(null)
                        setError("")
                      }
                    }}
                    className="ds-input min-h-9 w-full py-ds-xs" data-oid="c019eb5138" data-oid-shared="true"
                  />
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSelected(c)
                    if (c !== NONE_CATEGORY) {
                      setEditing(c)
                      setDraft(c)
                      setError("")
                    }
                  }}
                  title={c === NONE_CATEGORY ? "Show traces" : "Show traces and rename"}
                  className="type-body min-w-0 flex-1 break-words rounded-md text-left text-foreground" data-oid="797e1e80d7" data-oid-shared="true"
                >
                  {c}
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelected(c)}
                aria-label={`Show ${counts.get(c) ?? 0} traces in ${c}`}
                className="type-caption shrink-0 rounded-sm bg-muted px-ds-sm py-ds-xs text-muted-foreground hover:text-foreground" data-oid="28601b0ae8" data-oid-shared="true" data-oid-instance-targetable="true"
              >
                {counts.get(c) ?? 0}
              </button>
              {c !== NONE_CATEGORY ? (
                <button
                  type="button"
                  aria-label={`Delete ${c}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => remove(c)}
                  className="shrink-0 rounded-md p-ds-xs text-muted-foreground hover:bg-background hover:text-destructive" data-oid="9a9294d987" data-oid-shared="true"
                >
                  <X className="size-4" aria-hidden data-oid="1b85c1fe32" data-oid-shared="true" />
                </button>
              ) : (
                <span className="w-6 shrink-0" aria-hidden data-oid="5752cdda31" data-oid-shared="true" />
              )}
            </li>
          ))}
        </ol>
        {error && <p className="type-label text-destructive" data-oid="a9fd5d184d">{error}</p>}

        <form onSubmit={submitNew} className="flex gap-ds-sm" data-oid="1285b827b6">
          <label htmlFor="new-category" className="sr-only" data-oid="23b082fb60">
            New category name
          </label>
          <input
            id="new-category"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New category name"
            className="ds-input min-w-0 flex-1" data-oid="88a1904555"
          />
          <button type="submit" className="ds-button ds-button-secondary" data-oid="0888192f50">
            <Plus className="size-4" aria-hidden data-oid="dd5ea4fd5d" />
            Add
          </button>
        </form>

        <div className="flex flex-col gap-ds-sm border-t border-border pt-ds-lg" data-oid="4adb983cff" data-oid-text-editable="false" data-oid-text-source="element:button|element:p|expression:9f5600c6683c">
          <button type="button" className="ds-button ds-button-primary w-full" onClick={copyPrompt} disabled={flaggedCount === 0} data-oid="3c8c1b8525" data-oid-text-editable="false" data-oid-text-source="expression:5fae29991cca|expression:799b8968b361">
            {copied ? <Check className="size-4" aria-hidden data-oid="f917aa267c" /> : <ClipboardCopy className="size-4" aria-hidden data-oid="ae0a7af960" />}
            {copied ? "Copied" : "Copy categorization prompt"}
          </button>
          <p className="type-label text-muted-foreground" aria-live="polite" data-oid="27341f6aa9">
            {flaggedCount === 0
              ? "Mark traces Minor or Issue to build a prompt."
              : `Includes the category list and all ${flaggedCount} Minor/Issue traces. Paste it into any AI chat.`}
          </p>
          {manualPrompt && (
            <div className="ds-field" data-oid="f8164a17d1">
              <label htmlFor="manual-prompt" className="ds-field-label" data-oid="686a260a49">
                Clipboard is blocked. Select all and copy this prompt manually:
              </label>
              <textarea
                id="manual-prompt"
                readOnly
                autoFocus
                value={manualPrompt}
                onFocus={(e) => e.currentTarget.select()}
                rows={8}
                className="ds-input w-full resize-y font-caption" data-oid="dad04a8b68"
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-ds-md rounded-md border border-foreground bg-card p-ds-lg lg:sticky lg:top-32" data-oid="8d8e166804">
        {!active ? (
          <p className="type-body py-ds-2xl text-center text-muted-foreground" data-oid="d3da876ae4">Select a category to see traces</p>
        ) : (
          <>
            <div className="flex items-baseline justify-between gap-ds-md" data-oid="1724bc21ee">
              <h3 className="type-heading break-words text-foreground" data-oid="a8c28cb08a">{active}</h3>
              <p className="type-caption shrink-0 text-muted-foreground" data-oid="afb2a80f89" data-oid-text-editable="false" data-oid-text-source="expression:8395723e0d38|text">{listed.length} traces</p>
            </div>
            {listed.length === 0 ? (
              <p className="type-body rounded-md border border-dashed border-foreground px-ds-lg py-ds-xl text-center text-muted-foreground" data-oid="aafee85fdf">
                No traces in this category yet.
              </p>
            ) : (
              <ul className="flex flex-col gap-ds-sm" data-oid="14ac0b38d8">
                {listed.map(({ t, i }, index) => (
                  <li key={index} data-oid="8aefe09dbc" data-oid-shared="true" data-oid-instance-targetable="true">
                    <button
                      type="button"
                      onClick={() => onOpenTrace(i)}
                      className="flex w-full flex-col gap-ds-xs rounded-md border border-border bg-background px-ds-md py-ds-sm text-left hover:border-ring hover:bg-accent" data-oid="416c0cead7" data-oid-shared="true" data-oid-instance-targetable="true"
                    >
                      <span className="flex flex-wrap items-center gap-ds-sm" data-oid="0d2cc06918" data-oid-shared="true" data-oid-instance-targetable="true">
                        <span className="type-caption text-foreground" data-oid="ac65389c51" data-oid-shared="true" data-oid-instance-targetable="true">{t.id}</span>
                        <span
                          data-status={t.status}
                          className="type-caption rounded-sm bg-muted px-ds-sm uppercase text-muted-foreground data-[status=Issue]:bg-destructive data-[status=Issue]:text-destructive-foreground data-[status=Minor]:bg-warning data-[status=Minor]:text-warning-foreground data-[status=OK]:bg-success data-[status=OK]:text-success-foreground" data-oid="d154ded66e" data-oid-shared="true" data-oid-instance-targetable="true"
                        >
                          {t.status || "Unrated"}
                        </span>
                      </span>
                      <span className="type-label break-words text-muted-foreground" data-oid="d78c077a36" data-oid-shared="true" data-oid-instance-targetable="true">{t.scenario || "No scenario"}</span>
                      <span className="type-body whitespace-pre-wrap text-foreground [overflow-wrap:anywhere]" data-oid="5c35bea292" data-oid-shared="true" data-oid-instance-targetable="true">
                        {t.note || "No note yet."}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </section>
  )
}
