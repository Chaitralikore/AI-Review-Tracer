import { useRef, useState } from "react"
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
import { downloadText, mergeV2Rows, parseCSV, rowsToTraces, tracesToCSV } from "../lib/traces"
import { useTraceStore } from "../lib/useTraceStore"

export default function Index() {
  const store = useTraceStore()
  const { data } = store
  const { resolvedTheme } = useTheme()
  const [tab, setTab] = useState<Tab>("review")
  const [notice, setNotice] = useState("")
  const fileRef = useRef<HTMLInputElement>(null)
  const hasData = data.traces.length > 0

  const handleImport = async (file: File) => {
    try {
      const text = await file.text()
      const { traces, extraColumns } = rowsToTraces(parseCSV(text))
      if (traces.length === 0) {
        setNotice(`No rows found in ${file.name}. The first line must be a header row.`)
        return
      }
      const hasWork = data.traces.some((t) => t.status || t.note.trim())
      if (
        hasWork &&
        !window.confirm("Replace the current traces? Export a CSV first if you want to keep your annotations.")
      ) {
        return
      }
      store.replaceAll(traces, extraColumns, file.name)
      setNotice("")
      setTab("review")
    } catch {
      setNotice(`Couldn't read ${file.name}. Make sure it is a UTF-8 CSV file.`)
    }
  }

  const handleImportV2 = async (file: File) => {
    try {
      const text = await file.text()
      const result = mergeV2Rows(parseCSV(text), data.traces)
      if (result.error) {
        setNotice(`Couldn't import ${file.name}: ${result.error}`)
        return
      }
      store.setTraces(result.traces)
      if (result.missing.length > 0) {
        setNotice(
          `Merged ${result.merged} v2 result(s). Error: ${result.missing.length} id(s) not found in the current traces: ${result.missing.join(", ")}`,
        )
      } else {
        setNotice(`Merged ${result.merged} v2 result(s) from ${file.name}.`)
      }
    } catch {
      setNotice(`Couldn't read ${file.name}. Make sure it is a UTF-8 CSV file.`)
    }
  }

  const handleExport = () => {
    const base = (data.fileName || "traces").replace(/\.csv$/i, "")
    const stamp = new Date().toISOString().slice(0, 10)
    downloadText(`${base}-reviewed-${stamp}.csv`, tracesToCSV(data.traces, data.extraColumns))
  }

  return (
    <main
      className="min-h-screen bg-background text-foreground"
      style={resolvedTheme === "dark" ? DARK_THEME_VARS : undefined} data-oid="e43702f86d" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-style-dynamic="*"
    >
      <AppHeader
        tab={tab}
        onTabChange={setTab}
        hasData={hasData}
        fileName={data.fileName}
        traceCount={data.traces.length}
        onImportFile={handleImport}
        onImportV2File={handleImportV2}
        onExport={handleExport}
      />
      <input
        ref={fileRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleImport(file)
          e.target.value = ""
        }} data-oid="96610568e0"
      />

      <div className="mx-auto flex max-w-[1600px] flex-col gap-ds-md px-ds-xl py-ds-xl" data-oid="fa3be5d282" data-oid-text-editable="false" data-oid-text-source="expression:ab28bcc842b9|expression:627f3acd579e|expression:cbd7f8659d8a">
        {!store.storageOk && (
          <div role="alert" className="flex items-center gap-ds-sm rounded-lg border border-warning bg-warning px-ds-md py-ds-sm" data-oid="f665327237">
            <AlertTriangle className="size-4 shrink-0 text-warning-foreground" aria-hidden data-oid="72b940e732" />
            <p className="type-label text-warning-foreground" data-oid="ca4ef331f1">
              Browser storage is unavailable or full. Your work is only in memory — export a CSV to keep it.
            </p>
          </div>
        )}
        {notice && (
          <div role="alert" className="flex items-center justify-between gap-ds-sm rounded-lg border border-border bg-muted px-ds-md py-ds-sm" data-oid="8c0e154e6f">
            <p className="type-label break-words text-foreground" data-oid="d2a63c8284">{notice}</p>
            <button type="button" aria-label="Dismiss" className="text-muted-foreground hover:text-foreground" onClick={() => setNotice("")} data-oid="cec6edeb4e">
              <X className="size-4" aria-hidden data-oid="28eaf92530" />
            </button>
          </div>
        )}

        {!hasData ? (
          <EmptyState
            onImportClick={() => fileRef.current?.click()}
            onLoadSample={() => store.replaceAll(SAMPLE_TRACES, [], "sample-traces.csv")}
          />
        ) : (
          <div role="tabpanel" data-oid="2a2675c732" data-oid-text-editable="false" data-oid-text-source="expression:dd5fd6258a63|expression:014968f19b39|expression:537a38b3c7a8|expression:b1f26c109af4">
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
            {tab === "compare" && <CompareTab store={store} />}
            {tab === "summary" && <SummaryTab store={store} />}
          </div>
        )}
      </div>
    </main>
  )
}
