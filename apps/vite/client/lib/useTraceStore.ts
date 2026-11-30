import { useCallback, useEffect, useRef, useState } from "react"
import {
  NONE_CATEGORY,
  categoriesFromTraces,
  loadData,
  saveData,
  type AppData,
  type Trace,
} from "./traces"

const EMPTY: AppData = { traces: [], extraColumns: [], categories: [NONE_CATEGORY], fileName: "", index: 0 }

export function useTraceStore() {
  const [data, setData] = useState<AppData>(() => loadData() ?? EMPTY)
  const [storageOk, setStorageOk] = useState(true)
  const dataRef = useRef(data)
  dataRef.current = data

  useEffect(() => {
    const handle = window.setTimeout(() => setStorageOk(saveData(data)), 250)
    return () => window.clearTimeout(handle)
  }, [data])

  useEffect(() => {
    const flush = () => {
      saveData(dataRef.current)
    }
    window.addEventListener("beforeunload", flush)
    return () => window.removeEventListener("beforeunload", flush)
  }, [])

  const updateTrace = useCallback((index: number, patch: Partial<Trace>) => {
    setData((d) => ({
      ...d,
      traces: d.traces.map((t, j) => (j === index ? ({ ...t, ...patch } as Trace) : t)),
    }))
  }, [])

  const setIndex = useCallback((index: number) => {
    setData((d) => ({ ...d, index: Math.max(0, Math.min(d.traces.length - 1, index)) }))
  }, [])

  const replaceAll = useCallback((traces: Trace[], extraColumns: string[], fileName: string) => {
    setData({ traces, extraColumns, categories: categoriesFromTraces(traces), fileName, index: 0 })
  }, [])

  const setTraces = useCallback((traces: Trace[]) => {
    setData((d) => ({ ...d, traces }))
  }, [])

  const clearAll = useCallback(() => setData(EMPTY), [])

  const addCategory = useCallback(
    (raw: string): string | null => {
      const name = raw.trim()
      if (!name) return "Enter a category name."
      if (data.categories.includes(name)) return "That category already exists."
      setData((d) => {
        const rest = d.categories.filter((c) => c !== NONE_CATEGORY)
        return { ...d, categories: [...rest, name, NONE_CATEGORY] }
      })
      return null
    },
    [data.categories],
  )

  const renameCategory = useCallback(
    (from: string, raw: string): string | null => {
      const to = raw.trim()
      if (from === NONE_CATEGORY) return "This category can't be renamed."
      if (!to) return "Enter a category name."
      if (to === from) return null
      if (data.categories.includes(to)) return "That category already exists."
      setData((d) => ({
        ...d,
        categories: d.categories.map((c) => (c === from ? to : c)),
        traces: d.traces.map((t) => (t.category === from ? { ...t, category: to } : t)),
      }))
      return null
    },
    [data.categories],
  )

  const deleteCategory = useCallback((name: string) => {
    if (name === NONE_CATEGORY) return
    setData((d) => ({
      ...d,
      categories: d.categories.filter((c) => c !== name),
      traces: d.traces.map((t) => (t.category === name ? { ...t, category: "" } : t)),
    }))
  }, [])

  return {
    data,
    storageOk,
    updateTrace,
    setIndex,
    replaceAll,
    setTraces,
    clearAll,
    addCategory,
    renameCategory,
    deleteCategory,
  }
}

export type TraceStore = ReturnType<typeof useTraceStore>
