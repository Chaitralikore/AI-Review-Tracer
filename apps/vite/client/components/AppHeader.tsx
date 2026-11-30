import { useRef } from "react"
import { useTheme } from "next-themes"
import { Download, Moon, Sun, Upload } from "lucide-react"

export type Tab = "review" | "categories" | "compare" | "summary"

type Props = {
  tab: Tab
  onTabChange: (tab: Tab) => void
  hasData: boolean
  fileName: string
  traceCount: number
  onImportFile: (file: File) => void
  onImportV2File: (file: File) => void
  onExport: () => void
}

export function AppHeader({ tab, onTabChange, hasData, fileName, traceCount, onImportFile, onImportV2File, onExport }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const v2FileRef = useRef<HTMLInputElement>(null)
  const { resolvedTheme, setTheme } = useTheme()
  const dark = resolvedTheme === "dark"

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background" data-oid="b7649fda30" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-ds-lg px-ds-xl pt-ds-md" data-oid="9f2a4fb189">
        <div className="flex min-w-0 items-baseline gap-ds-md" data-oid="61c9299c32" data-oid-text-editable="false" data-oid-text-source="element:h1|expression:cfc461feb9ef">
          <h1 className="type-heading text-foreground" data-oid="e18ba33ce2">Trace Review</h1>
          {hasData && (
            <p className="type-caption truncate text-muted-foreground" data-oid="12349b271b" data-oid-text-editable="false" data-oid-text-source="expression:a2d511db9446|text|expression:b53cf775a52b|text">
              {fileName || "Untitled"} · {traceCount} traces · saved in this browser
            </p>
          )}
        </div>
        <div className="flex items-center gap-ds-sm" data-oid="bf8072a9a6">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onImportFile(file)
              e.target.value = ""
            }} data-oid="36c0310621"
          />
          <button type="button" className="ds-button ds-button-secondary" onClick={() => fileRef.current?.click()} data-oid="6411be0541">
            <Upload className="size-4" aria-hidden data-oid="c623283be2" />
            Import CSV
          </button>
          <input
            ref={v2FileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onImportV2File(file)
              e.target.value = ""
            }} data-oid="55b5b335ff"
          />
          <button type="button" className="ds-button ds-button-secondary" onClick={() => v2FileRef.current?.click()} disabled={!hasData} data-oid="01d744b32b">
            <Upload className="size-4" aria-hidden data-oid="2d243fa940" />
            Import v2 results
          </button>
          <button type="button" className="ds-button ds-button-primary" onClick={onExport} disabled={!hasData} data-oid="b2e1f6cd44">
            <Download className="size-4" aria-hidden data-oid="6d9b7d0325" />
            Export CSV
          </button>
          <button
            type="button"
            className="ds-button ds-button-secondary px-ds-sm"
            onClick={() => setTheme(dark ? "light" : "dark")}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            title={dark ? "Light mode" : "Dark mode"} data-oid="4ed88e2368"
          >
            {dark ? <Sun className="size-4" aria-hidden data-oid="dbc43230bf" /> : <Moon className="size-4" aria-hidden data-oid="193abc9079" />}
          </button>
        </div>
      </div>
      <div className="mx-auto max-w-[1600px] px-ds-xl pt-ds-md" data-oid="2aa98fa14d">
        <div role="tablist" aria-label="Screens" className="ds-tab-list gap-ds-lg border-b-0" data-oid="94b5a33920">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "review"}
            onClick={() => onTabChange("review")}
            className="ds-tab pb-ds-sm" data-oid="cbb1627441"
          >
            Review
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "categories"}
            onClick={() => onTabChange("categories")}
            className="ds-tab pb-ds-sm" data-oid="512bf8abe4"
          >
            Categories
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "compare"}
            onClick={() => onTabChange("compare")}
            className="ds-tab pb-ds-sm" data-oid="c42c23981a"
          >
            Compare
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "summary"}
            onClick={() => onTabChange("summary")}
            className="ds-tab pb-ds-sm" data-oid="2563c8e9ff"
          >
            Summary
          </button>
        </div>
      </div>
    </header>
  )
}
