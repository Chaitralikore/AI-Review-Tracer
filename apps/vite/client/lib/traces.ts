export const COLUMNS = [
  "id",
  "scenario",
  "model",
  "thinking_level",
  "prompt_version",
  "input",
  "output",
  "status",
  "note",
  "category",
  "cause",
  "v2_output",
  "v2_verdict",
] as const

export const CAUSES = ["Prompt gap", "Model", "Unclear"] as const
export const VERDICTS = ["Fixed", "Same", "New problem"] as const
export const NONE_CATEGORY = "None of the above"
export const MIN_NOTE_WORDS = 5

export type Trace = Record<string, string>

export type AppData = {
  traces: Trace[]
  extraColumns: string[]
  categories: string[]
  fileName: string
  index: number
}

export function emptyTrace(): Trace {
  const t: Trace = {}
  COLUMNS.forEach((c) => {
    t[c] = ""
  })
  return t
}

export function wordCount(text: string | undefined): number {
  if (!text) return 0
  return text.trim().split(/\s+/).filter(Boolean).length
}

export function isFlagged(t: Trace): boolean {
  return t.status === "Minor" || t.status === "Issue"
}

export function needsNote(t: Trace): boolean {
  return isFlagged(t) && wordCount(t.note) < MIN_NOTE_WORDS
}

export function normalizeStatus(v: string | undefined): string {
  const s = (v ?? "").trim().toLowerCase()
  if (s === "ok" || s === "pass") return "OK"
  if (s === "minor") return "Minor"
  if (s === "issue" || s === "fail") return "Issue"
  return ""
}

export function normalizeCause(v: string | undefined): string {
  const raw = (v ?? "").trim()
  const s = raw.toLowerCase().replace(/[_-]/g, " ")
  if (s === "prompt gap" || s === "prompt") return "Prompt gap"
  if (s === "model") return "Model"
  if (s === "unclear") return "Unclear"
  return raw
}

export function normalizeVerdict(v: string | undefined): string {
  const raw = (v ?? "").trim()
  const s = raw.toLowerCase().replace(/[_-]/g, " ")
  if (s === "fixed") return "Fixed"
  if (s === "same") return "Same"
  if (s === "new problem" || s === "new") return "New problem"
  return raw
}

/** RFC 4180 style parser: quoted fields, escaped quotes, embedded newlines, BOM. */
export function parseCSV(input: string): string[][] {
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input
  const rows: string[][] = []
  let row: string[] = []
  let field = ""
  let inQuotes = false
  let i = 0
  while (i < text.length) {
    const c = text[i]
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i += 2
          continue
        }
        inQuotes = false
        i++
        continue
      }
      field += c
      i++
      continue
    }
    if (c === '"') {
      inQuotes = true
    } else if (c === ",") {
      row.push(field)
      field = ""
    } else if (c === "\n") {
      row.push(field)
      rows.push(row)
      row = []
      field = ""
    } else if (c !== "\r") {
      field += c
    }
    i++
  }
  if (field !== "" || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  return rows.filter((r) => !(r.length === 1 && r[0].trim() === ""))
}

const HEADER_ALIASES: Record<string, string> = {
  input_thread: "input",
}

/** Trim, lowercase, spaces/hyphens -> underscores, then map aliases. Unknown/blank headers -> "". */
export function normalizeHeader(h: string, allowed: readonly string[] = COLUMNS): string {
  const base = h
    .replace(/^﻿/, "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
  const key = HEADER_ALIASES[base] ?? base
  return allowed.includes(key) ? key : ""
}

/** Derive a status from the note: "OK" exactly, or a note starting with "Minor" / "Issue". */
export function statusFromNote(note: string | undefined): string {
  const n = (note ?? "").trim()
  if (n.toLowerCase() === "ok") return "OK"
  if (/^minor/i.test(n)) return "Minor"
  if (/^issue/i.test(n)) return "Issue"
  return ""
}

export function rowsToTraces(rows: string[][]): { traces: Trace[]; extraColumns: string[] } {
  if (rows.length === 0) return { traces: [], extraColumns: [] }
  const header = rows[0].map((h) => normalizeHeader(h))
  const traces = rows.slice(1).map((r, idx) => {
    const t = emptyTrace()
    header.forEach((h, j) => {
      if (h && (r[j] ?? "") !== "") t[h] = r[j] ?? ""
    })
    if (!t.id.trim()) t.id = String(idx + 1)
    t.id = t.id.trim()
    t.status = normalizeStatus(t.status) || statusFromNote(t.note)
    t.cause = normalizeCause(t.cause)
    t.v2_verdict = normalizeVerdict(t.v2_verdict)
    t.category = t.category.trim()
    return t
  })
  return { traces, extraColumns: [] }
}

const V2_COLUMNS = ["id", "v2_output", "v2_verdict", "v1_output"] as const

/** Merge a second CSV (id, v2_output, v2_verdict; v1_output ignored) into traces by id. */
export function mergeV2Rows(
  rows: string[][],
  traces: Trace[],
): { traces: Trace[]; merged: number; missing: string[]; error?: string } {
  if (rows.length === 0) return { traces, merged: 0, missing: [], error: "The file is empty." }
  const header = rows[0].map((h) => normalizeHeader(h, V2_COLUMNS))
  const idCol = header.indexOf("id")
  if (idCol < 0) return { traces, merged: 0, missing: [], error: "The v2 file needs an id column." }
  const outCol = header.indexOf("v2_output")
  const verdictCol = header.indexOf("v2_verdict")
  if (outCol < 0 && verdictCol < 0) {
    return { traces, merged: 0, missing: [], error: "The v2 file needs a v2_output or v2_verdict column." }
  }
  const byId = new Map<string, number>()
  traces.forEach((t, i) => {
    const id = t.id.trim()
    if (id && !byId.has(id)) byId.set(id, i)
  })
  const next = traces.slice()
  const missing: string[] = []
  let merged = 0
  rows.slice(1).forEach((r) => {
    const id = (r[idCol] ?? "").trim()
    if (!id) return
    const i = byId.get(id)
    if (i === undefined) {
      if (!missing.includes(id)) missing.push(id)
      return
    }
    const patch: Partial<Trace> = {}
    if (outCol >= 0) patch.v2_output = r[outCol] ?? ""
    if (verdictCol >= 0) patch.v2_verdict = normalizeVerdict(r[verdictCol])
    next[i] = { ...next[i], ...patch } as Trace
    merged++
  })
  return { traces: next, merged, missing }
}

function escapeCell(v: string): string {
  return /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
}

export function tracesToCSV(traces: Trace[], extraColumns: string[]): string {
  const cols = [...COLUMNS, ...extraColumns]
  const lines = [cols.join(",")]
  traces.forEach((t) => {
    lines.push(cols.map((c) => escapeCell(t[c] ?? "")).join(","))
  })
  return "﻿" + lines.join("\r\n")
}

export function categoriesFromTraces(traces: Trace[], existing: string[] = []): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  const push = (c: string) => {
    const name = c.trim()
    if (!name || name === NONE_CATEGORY || seen.has(name)) return
    seen.add(name)
    out.push(name)
  }
  existing.forEach(push)
  traces.forEach((t) => push(t.category ?? ""))
  return [...out, NONE_CATEGORY]
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const ta = document.createElement("textarea")
      ta.value = text
      ta.style.position = "fixed"
      ta.style.opacity = "0"
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand("copy")
      ta.remove()
      return ok
    } catch {
      return false
    }
  }
}

const STORAGE_KEY = "trace-review:v1"

export function loadData(): AppData | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const d = JSON.parse(raw)
    if (!d || !Array.isArray(d.traces)) return null
    const traces: Trace[] = d.traces.map((t: Trace) => ({ ...emptyTrace(), ...t }))
    return {
      traces,
      extraColumns: Array.isArray(d.extraColumns) ? d.extraColumns : [],
      categories: categoriesFromTraces(traces, Array.isArray(d.categories) ? d.categories : []),
      fileName: typeof d.fileName === "string" ? d.fileName : "",
      index: Number(d.index) || 0,
    }
  } catch {
    return null
  }
}

export function saveData(d: AppData): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(d))
    return true
  } catch {
    return false
  }
}

export function buildCategorizationPrompt(traces: Trace[], categories: string[]): string {
  const noted = traces.filter((t) => (t.note ?? "").trim())
  const lines = [
    "You are helping categorize notes from a manual review of AI output traces.",
    "Each note describes the first upstream error a reviewer found in one trace.",
    "",
    "Categories:",
    ...categories.map((c) => `- ${c}`),
    "",
    `Assign each note exactly one category from the list. If none fits, use "${NONE_CATEGORY}" and suggest a short new category name.`,
    "If several notes share a theme that no category covers, propose it as a new category.",
    "",
    "Reply with a table: id | category | suggested_new_category (blank if not needed).",
    "",
    `Notes (${noted.length}):`,
    ...noted.map((t) => `[${t.id}] (${t.status || "Unrated"}) ${t.note.trim().replace(/\s+/g, " ")}`),
  ]
  return lines.join("\n")
}
