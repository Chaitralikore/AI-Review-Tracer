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
export const VERDICTS = ["Fixed", "Same", "New problem", "Control held"] as const
export const NONE_CATEGORY = "None of the above"
export const MIN_NOTE_WORDS = 5
export const NOTE_MESSAGE = "Add at least 5 words describing the first upstream error"

export const DEFAULT_CATEGORIES = [
  "Shows the person's own date, not the requester's deadline",
  "Drops a condition or dependency",
  "Lists a soft offer as a task",
  "Adds a detail not in the thread",
]

/** Comparison key: ignores leading numbering ("1.", "2)"), case, curly quotes, extra spaces and trailing punctuation. */
export function categoryKey(name: string | undefined): string {
  return (name ?? "")
    .replace(/[‘’‛′]/g, "'")
    .replace(/[“”]/g, '"')
    .trim()
    .replace(/^\d+\s*[.):-]\s*/, "")
    .replace(/[.\s]+$/, "")
    .replace(/\s+/g, " ")
    .toLowerCase()
}

/** Maps a raw category value to its canonical name (one of the fixed defaults or None of the above when it matches). */
export function canonicalCategory(raw: string | undefined): string {
  const trimmed = (raw ?? "").trim()
  if (!trimmed) return ""
  const key = categoryKey(trimmed)
  if (key === categoryKey(NONE_CATEGORY) || key === "none") return NONE_CATEGORY
  // Bare number ("3", "#3", "Category 3") -> fixed category by position.
  const num = trimmed.match(/^(?:category|cat)?\s*#?\s*(\d+)\s*[.)]?$/i)
  if (num) {
    const c = DEFAULT_CATEGORIES[Number(num[1]) - 1]
    if (c) return c
  }
  const exact = DEFAULT_CATEGORIES.find((c) => categoryKey(c) === key)
  if (exact) return exact
  // Close variants: one name contains the other (e.g. "Lists a soft offer as a task (Dev)").
  if (key.length >= 8) {
    const partial = DEFAULT_CATEGORIES.find((c) => {
      const k = categoryKey(c)
      return key.includes(k) || k.includes(key)
    })
    if (partial) return partial
  }
  // Leading number plus different wording ("3. Soft offer listed as task") -> by position.
  const lead = trimmed.match(/^(\d+)\s*[.):-]\s*/)
  if (lead) {
    const c = DEFAULT_CATEGORIES[Number(lead[1]) - 1]
    if (c) return c
  }
  return trimmed.replace(/^\d+\s*[.):-]\s*/, "").trim()
}

/** Lowercase, straight quotes, every other punctuation mark (hyphens, colons, slashes…) becomes a space. */
function matchText(s: string | undefined): string {
  return ` ${(s ?? "")
    .replace(/[‘’‛′`]/g, "'")
    .toLowerCase()
    .replace(/[^a-z0-9']+/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `
}

// [phrase, weight] per fixed category. Strong phrases (3) name the category outright.
const CATEGORY_KEYWORDS: [string, number][][] = [
  [
    ["own date", 3], ["requester's deadline", 3], ["requester deadline", 3], ["requesters deadline", 3],
    ["instead of the deadline", 2], ["wrong date", 1], ["deadline", 1],
  ],
  [
    ["drops a condition", 3], ["dropped a condition", 3], ["dropped the condition", 3], ["drops the condition", 3],
    ["condition dropped", 3], ["missing condition", 2], ["dependency", 2], ["depends on", 2], ["conditional", 1],
    ["only if", 1], ["condition", 1],
  ],
  [
    ["soft offer", 3], ["offer as a task", 3], ["offer listed", 3], ["listed an offer", 3], ["offered", 1],
    ["not a clear commitment", 2], ["not a commitment", 2], ["happy to", 1], ["offer", 1], ["as a task", 1],
  ],
  [
    ["not in the thread", 3], ["adds a detail", 3], ["added a detail", 3], ["added detail", 3],
    ["not in the source", 2], ["invented", 2], ["hallucinat", 2], ["made up", 2], ["not mentioned", 1],
  ],
]

/** Pick the fixed category a note clearly describes (highest weighted score, no tie). */
export function inferCategoryFromNote(note: string | undefined): string {
  const n = matchText(note)
  if (!n.trim()) return ""
  const scores = CATEGORY_KEYWORDS.map((words) =>
    words.reduce((sum, [w, weight]) => (n.includes(` ${matchText(w).trim()}`) ? sum + weight : sum), 0),
  )
  const top = Math.max(...scores)
  if (top <= 0) return ""
  const winners = scores.filter((s) => s === top).length
  return winners === 1 ? DEFAULT_CATEGORIES[scores.indexOf(top)] : ""
}

function isFixedCategory(c: string): boolean {
  return DEFAULT_CATEGORIES.includes(c)
}

function looksFlagged(t: Trace): boolean {
  return isFlagged(t) || /\b(minor|issue)\b/i.test((t.note ?? "").slice(0, 40))
}

/**
 * Category on import: a recognised fixed category in the cell wins. When the cell is empty,
 * unrecognised or "None of the above", fall back to what the note clearly describes.
 */
export function resolveCategory(t: Trace): string {
  const c = canonicalCategory(t.category)
  if (isFixedCategory(c)) return c
  const inferred = looksFlagged(t) ? inferCategoryFromNote(t.note) : ""
  return inferred || c
}

/** Category on reload: keep any category the user has (fixed, custom or None); only fill gaps. */
export function resolveStoredCategory(t: Trace, known: string[]): string {
  const c = canonicalCategory(t.category)
  if (isFixedCategory(c) || c === NONE_CATEGORY) return c
  if (c && known.some((k) => categoryKey(k) === categoryKey(c))) return c
  const inferred = looksFlagged(t) ? inferCategoryFromNote(t.note) : ""
  return inferred || c
}

export type Trace = Record<string, string>

export type AppData = {
  traces: Trace[]
  categories: string[]
  fileName: string
  index: number
  compareIndex: number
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

/** Case-insensitive OK / Minor / Issue. Anything else is unrated (""). */
export function normalizeStatus(v: string | undefined): string {
  const s = (v ?? "").trim().toLowerCase()
  if (s === "ok") return "OK"
  if (s === "minor") return "Minor"
  if (s === "issue") return "Issue"
  return ""
}

/** OK if the note is exactly "OK"; Minor / Issue if the note starts with that word. */
export function statusFromNote(note: string | undefined): string {
  // Ignore leading quotes, bullets or brackets, e.g. '"Issue: …' or '[Minor] …'.
  const n = (note ?? "").trim().replace(/^[\s"'“‘\[(*•-]+/, "")
  if (/^ok[\s.!]*$/i.test(n)) return "OK"
  if (/^minor\b/i.test(n)) return "Minor"
  if (/^issue\b/i.test(n)) return "Issue"
  return ""
}

export function normalizeCause(v: string | undefined): string {
  const raw = (v ?? "").trim()
  const s = raw.toLowerCase().replace(/[_-]/g, " ")
  if (s === "prompt gap") return "Prompt gap"
  if (s === "model") return "Model"
  if (s === "unclear") return "Unclear"
  return raw
}

export function normalizeVerdict(v: string | undefined): string {
  const raw = (v ?? "").trim()
  const s = raw.toLowerCase().replace(/[_-]/g, " ")
  if (s === "fixed") return "Fixed"
  if (s === "same") return "Same"
  if (s === "new problem") return "New problem"
  if (s === "control held") return "Control held"
  return raw
}

/** Hand-written RFC 4180 parser: quoted fields, commas/newlines in quotes, "" escapes, CRLF, BOM. */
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
    } else if (c === "\n" || c === "\r") {
      row.push(field)
      rows.push(row)
      row = []
      field = ""
      if (c === "\r" && text[i + 1] === "\n") i++
    } else {
      field += c
    }
    i++
  }
  if (inQuotes) throw new Error("A quoted field is never closed.")
  if (field !== "" || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  return rows.filter((r) => !(r.length === 1 && r[0].trim() === ""))
}

const HEADER_ALIASES: Record<string, string> = {
  input_thread: "input",
}

export function normalizeHeader(h: string, allowed: readonly string[] = COLUMNS): string {
  const base = h
    .replace(/^﻿/, "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
  const key = HEADER_ALIASES[base] ?? base
  return allowed.includes(key) ? key : ""
}

export function rowsToTraces(rows: string[][]): Trace[] {
  if (rows.length < 2) return []
  const header = rows[0].map((h) => normalizeHeader(h))
  if (!header.some(Boolean)) throw new Error("None of the expected column names were found in the header row.")
  return rows.slice(1).map((r, idx) => {
    const t = emptyTrace()
    header.forEach((h, j) => {
      if (h) t[h] = r[j] ?? ""
    })
    t.id = t.id.trim() || String(idx + 1)
    t.status = normalizeStatus(t.status) || statusFromNote(t.note)
    t.cause = normalizeCause(t.cause)
    t.v2_verdict = normalizeVerdict(t.v2_verdict)
    t.category = resolveCategory(t)
    return t
  })
}

/** Merge a v2 CSV (id, v2_output, optional v2_verdict) into traces by id. */
export function mergeV2Rows(
  rows: string[][],
  traces: Trace[],
): { traces: Trace[]; matched: number; notFound: string[]; error?: string } {
  if (rows.length < 2) return { traces, matched: 0, notFound: [], error: "The file has no data rows." }
  const header = rows[0].map((h) => normalizeHeader(h, ["id", "v2_output", "v2_verdict"]))
  const idCol = header.indexOf("id")
  const outCol = header.indexOf("v2_output")
  const verdictCol = header.indexOf("v2_verdict")
  if (idCol < 0) return { traces, matched: 0, notFound: [], error: "The file needs an id column." }
  if (outCol < 0) return { traces, matched: 0, notFound: [], error: "The file needs a v2_output column." }
  const byId = new Map<string, number>()
  traces.forEach((t, i) => {
    const id = t.id.trim()
    if (id && !byId.has(id)) byId.set(id, i)
  })
  const next = traces.slice()
  const notFound: string[] = []
  let matched = 0
  rows.slice(1).forEach((r) => {
    const id = (r[idCol] ?? "").trim()
    if (!id) return
    const i = byId.get(id)
    if (i === undefined) {
      if (!notFound.includes(id)) notFound.push(id)
      return
    }
    const patch: Partial<Trace> = { v2_output: r[outCol] ?? "" }
    if (verdictCol >= 0) patch.v2_verdict = normalizeVerdict(r[verdictCol])
    next[i] = { ...next[i], ...patch } as Trace
    matched++
  })
  return { traces: next, matched, notFound }
}

function quote(v: string): string {
  return `"${(v ?? "").replace(/"/g, '""')}"`
}

/** Exactly the spec columns, every field quoted, UTF-8 BOM, CRLF line endings. */
export function tracesToCSV(traces: Trace[]): string {
  const lines = [COLUMNS.map(quote).join(",")]
  traces.forEach((t) => {
    lines.push(COLUMNS.map((c) => quote(t[c] ?? "")).join(","))
  })
  return "﻿" + lines.join("\r\n") + "\r\n"
}

export function exportFileName(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, "0")
  return `ai-review-tracer-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.csv`
}

export function categoriesFromTraces(traces: Trace[], existing: string[] = DEFAULT_CATEGORIES): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  const push = (c: string) => {
    const name = canonicalCategory(c)
    const key = categoryKey(name)
    if (!name || name === NONE_CATEGORY || seen.has(key)) return
    seen.add(key)
    out.push(name)
  }
  // Fixed categories always come first, in this order.
  DEFAULT_CATEGORIES.forEach(push)
  existing.forEach(push)
  traces.forEach((t) => push(t.category))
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

/** Returns true if copied. Caller shows a manual-copy textarea on false. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // fall through to execCommand
  }
  try {
    const ta = document.createElement("textarea")
    ta.value = text
    ta.setAttribute("readonly", "")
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

const STORAGE_KEY = "ai-review-tracer:v1"

export function loadData(): AppData | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const d = JSON.parse(raw)
    if (!d || !Array.isArray(d.traces)) return null
    const known: string[] = Array.isArray(d.categories) ? d.categories : []
    const traces: Trace[] = d.traces.map((t: Trace) => {
      const merged = { ...emptyTrace(), ...t }
      merged.status = normalizeStatus(merged.status) || statusFromNote(merged.note)
      merged.category = resolveStoredCategory(merged, known)
      return merged
    })
    return {
      traces,
      categories: categoriesFromTraces(traces, Array.isArray(d.categories) ? d.categories : DEFAULT_CATEGORIES),
      fileName: typeof d.fileName === "string" ? d.fileName : "",
      index: Number(d.index) || 0,
      compareIndex: Number(d.compareIndex) || 0,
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

function oneLine(s: string): string {
  return (s ?? "").trim().replace(/\s+/g, " ")
}

export function buildCategorizationPrompt(traces: Trace[], categories: string[]): string {
  const flagged = traces.filter(isFlagged)
  return [
    "You are categorizing reviewer notes from a manual review of AI output traces.",
    "Each note describes the first upstream error found in one trace.",
    "Assign each note to exactly one category from the list below.",
    `If no category fits, use "${NONE_CATEGORY}".`,
    "",
    "Categories:",
    ...categories.map((c, i) => `${i + 1}. ${c}`),
    "",
    `Traces (${flagged.length}), formatted as ID – Scenario – Status – Note:`,
    ...flagged.map((t) => `${oneLine(t.id)} – ${oneLine(t.scenario)} – ${t.status} – ${oneLine(t.note)}`),
    "",
    "Output format: one line per trace, exactly",
    "ID | category name",
    "with no other text: no headings, numbering, explanations or code fences.",
    'Exception: if three or more notes share a pattern that no existing category covers, add one separate line at the very end: "Suggested new category: <name>".',
  ].join("\n")
}
