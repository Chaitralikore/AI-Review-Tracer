import { useCallback, useEffect, useState } from "react"
import {
  DEFAULT_CATEGORIES,
  NONE_CATEGORY,
  categoriesFromTraces,
  categoryKey,
  loadData,
  saveData,
  type AppData,
  type Trace,
} from "./traces"

const emptyData = (): AppData => ({
  traces: [],
  categories: [...DEFAULT_CATEGORIES, NONE_CATEGORY],
  fileName: "",
  index: 0,
  compareIndex: 0,
})

export function useTraceStore() {
  const [data, setData] = useState<AppData>(() => loadData() ?? emptyData())
  const [storageOk, setStorageOk] = useState(true)

  // Save on every change.
  useEffect(() => {
    setStorageOk(saveData(data))
  }, [data])

  const updateTrace = useCallback((index: number, patch: Partial<Trace>) => {
    setData((d) => ({
      ...d,
      traces: d.traces.map((t, j) => (j === index ? ({ ...t, ...patch } as Trace) : t)),
    }))
  }, [])

  const setIndex = useCallback((index: number) => {
    setData((d) => ({ ...d, index: Math.max(0, Math.min(d.traces.length - 1, index)) }))
  }, [])

  const setCompareIndex = useCallback((compareIndex: number) => {
    setData((d) => ({ ...d, compareIndex: Math.max(0, compareIndex) }))
  }, [])

  const replaceAll = useCallback((traces: Trace[], fileName: string) => {
    setData((d) => ({
      traces,
      categories: categoriesFromTraces(traces, d.categories),
      fileName,
      index: 0,
      compareIndex: 0,
    }))
  }, [])

  const setTraces = useCallback((traces: Trace[]) => {
    setData((d) => ({ ...d, traces }))
  }, [])

  const clearAll = useCallback(() => setData(emptyData()), [])

  const addCategory = useCallback(
    (raw: string): string | null => {
      const name = raw.trim()
      if (!name) return "Enter a category name."
      if (data.categories.some((c) => categoryKey(c) === categoryKey(name))) return "That category already exists."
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
      if (data.categories.some((c) => c !== from && categoryKey(c) === categoryKey(to)))
        return "That category already exists."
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
      traces: d.traces.map((t) => (t.category === name ? { ...t, category: NONE_CATEGORY } : t)),
    }))
  }, [])

  return {
    data,
    storageOk,
    updateTrace,
    setIndex,
    setCompareIndex,
    replaceAll,
    setTraces,
    clearAll,
    addCategory,
    renameCategory,
    deleteCategory,
  }
}

export type TraceStore = ReturnType<typeof useTraceStore>
