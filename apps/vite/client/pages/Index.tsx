import { useEffect, useRef, useState } from "react"
import { useTheme } from "next-themes"
import { AlertTriangle, X } from "lucide-react"
import { AppHeader, type Tab } from "../components/AppHeader"
import { EmptyState } from "../components/EmptyState"
import { ReviewTab } from "../components/ReviewTab"
import { CategoriesTab } from "../components/CategoriesTab"
import { CompareTab } from "../components/CompareTab"
import { SummaryTab } from "../components/SummaryTab"
import { DARK_THEME_VARS } from "../lib/theme"
import { SAMPLE_TRACES } from "../lib/sample"
import { downloadText, exportFileName, mergeV2Rows, parseCSV, rowsToTraces, tracesToCSV } from "../lib/traces"
import { useTraceStore } from "../lib/useTraceStore"

type Notice = { kind: "error" | "info"; text: string } | null

const TAB_KEY = "ai-review-tracer:tab"
const TABS: Tab[] = ["review", "categories", "compare", "summary"]

function loadTab(): Tab {
  try {
    const v = window.localStorage.getItem(TAB_KEY) as Tab | null
    return v && TABS.includes(v) ? v : "review"
  } catch {
    return "review"
  }
}

export default function Index() {
  const store = useTraceStore()
  const { data } = store
  const { resolvedTheme } = useTheme()
  const [tab, setTab] = useState<Tab>(loadTab)

  // Remember the open screen so a refresh returns to it.
  useEffect(() => {
    try {
      window.localStorage.setItem(TAB_KEY, tab)
    } catch {
      // storage unavailable; tab just resets on refresh
    }
  }, [tab])
  const [notice, setNotice] = useState<Notice>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const v2FileRef = useRef<HTMLInputElement>(null)
  const hasData = data.traces.length > 0
  const compareCount = data.traces.filter((t) => t.v2_output.trim()).length

  const confirmReplace = () =>
    !hasData ||
    window.confirm(
      `Importing replaces the current ${data.traces.length} traces and their annotations. Export CSV first if you want to keep them. Continue?`,
    )

  const handleImport = async (file: File) => {
    let text: string
    try {
      text = await file.text()
    } catch {
      setNotice({ kind: "error", text: `Couldn't read ${file.name}. Make sure it is a UTF-8 CSV file.` })
      return
    }
    let traces
    try {
      traces = rowsToTraces(parseCSV(text))
    } catch (err) {
      setNotice({
        kind: "error",
        text: `Couldn't parse ${file.name}: ${err instanceof Error ? err.message : "invalid CSV"}`,
      })
      return
    }
    if (traces.length === 0) {
      setNotice({ kind: "error", text: `${file.name} has no data rows. The first line must be a header row followed by at least one trace.` })
      return
    }
    if (!confirmReplace()) return
    store.replaceAll(traces, file.name)
    setNotice({ kind: "info", text: `Imported ${traces.length} traces from ${file.name}.` })
    setTab("review")
  }

  const handleImportV2 = async (file: File) => {
    try {
      const result = mergeV2Rows(parseCSV(await file.text()), data.traces)
      if (result.error) {
        setNotice({ kind: "error", text: `Couldn't import ${file.name}: ${result.error}` })
        return
      }
      store.setTraces(result.traces)
      const nf = result.notFound.length
      setNotice({
        kind: nf > 0 ? "error" : "info",
        text:
          `v2 results: ${result.matched} matched, ${nf} id(s) not found` +
          (nf > 0 ? ` (${result.notFound.slice(0, 20).join(", ")}${nf > 20 ? ", …" : ""}).` : "."),
      })
    } catch (err) {
      setNotice({
        kind: "error",
        text: `Couldn't parse ${file.name}: ${err instanceof Error ? err.message : "invalid CSV"}`,
      })
    }
  }

  const handleExport = () => downloadText(exportFileName(), tracesToCSV(data.traces))

  const handleClear = () => {
    if (!window.confirm("Delete all traces, annotations and categories from this browser? Export CSV first to keep a copy.")) return
    store.clearAll()
    setNotice(null)
    setTab("review")
  }

  return (
    <main className="min-h-screen bg-background text-foreground" style={resolvedTheme === "dark" ? DARK_THEME_VARS : undefined} data-oid="fa870659ab" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false" data-oid-style-dynamic="*">
      <AppHeader
        tab={tab}
        onTabChange={setTab}
        hasData={hasData}
        traceCount={data.traces.length}
        categoryCount={data.categories.length}
        compareCount={compareCount}
        onImportClick={() => fileRef.current?.click()}
        onImportV2Click={() => v2FileRef.current?.click()}
        onExport={handleExport}
        onClear={handleClear}
      />
      <input
        ref={fileRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        aria-label="Import CSV file"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleImport(file)
          e.target.value = ""
        }} data-oid="386718a40f"
      />
      <input
        ref={v2FileRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        aria-label="Import v2 results file"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleImportV2(file)
          e.target.value = ""
        }} data-oid="11ebcdd5f6"
      />

      {!store.storageOk && (
        <div role="status" className="border-b border-warning bg-warning" data-oid="e0c0e3a9a7">
          <div className="mx-auto flex max-w-[1400px] items-center gap-ds-sm px-ds-lg py-ds-xs" data-oid="ac8d81921a">
            <AlertTriangle className="size-4 shrink-0 text-warning-foreground" aria-hidden data-oid="e62eaa8ba1" />
            <p className="type-label text-warning-foreground" data-oid="866a5bc27d">
              Changes won't persist in this browser (storage unavailable). Use Export CSV to save your work.
            </p>
          </div>
        </div>
      )}

      <div className="mx-auto flex max-w-[1400px] flex-col gap-ds-lg px-ds-lg py-ds-lg" data-oid="db6c731754" data-oid-text-editable="false" data-oid-text-source="expression:a04caef92987|expression:c2435d827881">
        {notice && (
          <div
            role={notice.kind === "error" ? "alert" : "status"}
            data-kind={notice.kind}
            className="flex items-center justify-between gap-ds-sm rounded-lg border border-border bg-muted px-ds-md py-ds-sm data-[kind=error]:border-destructive" data-oid="0db0279cac"
          >
            <p className="type-label break-words text-foreground" data-oid="700e794745">{notice.text}</p>
            <button
              type="button"
              aria-label="Dismiss"
              className="rounded-md p-ds-xs text-muted-foreground hover:text-foreground"
              onClick={() => setNotice(null)} data-oid="0ad2ae0a9e"
            >
              <X className="size-4" aria-hidden data-oid="cc09a93ed3" />
            </button>
          </div>
        )}

        {!hasData ? (
          <EmptyState
            onImportClick={() => fileRef.current?.click()}
            onLoadSample={() => store.replaceAll(SAMPLE_TRACES, "sample-traces.csv")}
          />
        ) : (
          <div role="tabpanel" data-oid="697fff7213" data-oid-text-editable="false" data-oid-text-source="expression:dd5fd6258a63|expression:014968f19b39|expression:12ad0acb98ff|expression:b1f26c109af4">
            {tab === "review" && <ReviewTab store={store} />}
            {tab === "categories" && (
              <CategoriesTab
                store={store}
                onOpenTrace={(i) => {
                  store.setIndex(i)
                  setTab("review")
                  window.scrollTo({ top: 0 })
                }}
              />
            )}
            {tab === "compare" && <CompareTab store={store} onImportV2Click={() => v2FileRef.current?.click()} />}
            {tab === "summary" && <SummaryTab store={store} />}
          </div>
        )}
      </div>
    </main>
  )
}
