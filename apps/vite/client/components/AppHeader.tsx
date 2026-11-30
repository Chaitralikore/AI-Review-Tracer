import { useTheme } from "next-themes"
import { Download, FileUp, Moon, Sun, Trash2, Upload } from "lucide-react"

export type Tab = "review" | "categories" | "compare" | "summary"

type Props = {
  tab: Tab
  onTabChange: (tab: Tab) => void
  hasData: boolean
  traceCount: number
  categoryCount: number
  compareCount: number
  onImportClick: () => void
  onImportV2Click: () => void
  onExport: () => void
  onClear: () => void
}

export function AppHeader({
  tab,
  onTabChange,
  hasData,
  traceCount,
  categoryCount,
  compareCount,
  onImportClick,
  onImportV2Click,
  onExport,
  onClear,
}: Props) {
  const { resolvedTheme, setTheme } = useTheme()
  const dark = resolvedTheme === "dark"

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background" data-oid="4faee2de80" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-ds-md px-ds-lg pt-ds-md" data-oid="2d27d83ff1">
        <h1 className="type-heading text-foreground" data-oid="3ac7a5ee3b">AI Review Tracer</h1>
        <div className="flex flex-wrap items-center gap-ds-sm" data-oid="10120ad1da">
          <button type="button" className="ds-button ds-button-secondary" onClick={onImportClick} data-oid="4e16c10784">
            <Upload className="size-4" aria-hidden data-oid="616f961eed" />
            Import CSV
          </button>
          <button type="button" className="ds-button ds-button-secondary" onClick={onImportV2Click} disabled={!hasData} data-oid="b7c61a04d1">
            <FileUp className="size-4" aria-hidden data-oid="fcd6ac0b60" />
            Import v2 results
          </button>
          <button type="button" className="ds-button ds-button-primary" onClick={onExport} disabled={!hasData} data-oid="5a1e7a1ab8">
            <Download className="size-4" aria-hidden data-oid="d67e1e468b" />
            Export CSV
          </button>
          <button
            type="button"
            className="ds-button ds-button-secondary text-destructive hover:text-destructive"
            onClick={onClear}
            disabled={!hasData} data-oid="55b5b335ff"
          >
            <Trash2 className="size-4" aria-hidden data-oid="6726580eef" />
            Clear Data
          </button>
          <button
            type="button"
            className="ds-button ds-button-secondary px-ds-sm"
            onClick={() => setTheme(dark ? "light" : "dark")}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            title={dark ? "Light theme" : "Dark theme"} data-oid="3e23319598"
          >
            {dark ? <Sun className="size-4" aria-hidden data-oid="ad39388979" /> : <Moon className="size-4" aria-hidden data-oid="21966d4610" />}
          </button>
        </div>
      </div>
      <div className="mx-auto max-w-[1200px] px-ds-lg pt-ds-md" data-oid="daa40ed8f9">
        <div role="tablist" aria-label="Screens" className="ds-tab-list gap-ds-lg border-b-0" data-oid="053eabbca0">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "review"}
            onClick={() => onTabChange("review")}
            className="ds-tab inline-flex items-center gap-ds-xs pb-ds-sm" data-oid="1f7aac6f6a"
          >
            Review
            <span className="type-caption rounded-full bg-muted px-ds-sm text-muted-foreground" data-oid="4cd6e10a92">{traceCount}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "categories"}
            onClick={() => onTabChange("categories")}
            className="ds-tab inline-flex items-center gap-ds-xs pb-ds-sm" data-oid="5ddbbaa021"
          >
            Categories
            <span className="type-caption rounded-full bg-muted px-ds-sm text-muted-foreground" data-oid="797bf469a7">{categoryCount}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "compare"}
            onClick={() => onTabChange("compare")}
            className="ds-tab inline-flex items-center gap-ds-xs pb-ds-sm" data-oid="2563c8e9ff"
          >
            Compare
            <span className="type-caption rounded-full bg-muted px-ds-sm text-muted-foreground" data-oid="f45aad26dc">{compareCount}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "summary"}
            onClick={() => onTabChange("summary")}
            className="ds-tab inline-flex items-center gap-ds-xs pb-ds-sm" data-oid="f4315f5a1c"
          >
            Summary
          </button>
        </div>
      </div>
    </header>
  )
}
