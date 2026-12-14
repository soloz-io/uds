import * as React from "react"
import type { DatasetData } from "@/components/blocks/EvalDatasetViews"
import { mockDatasetExperiment, mockDatasetSummaries, mockDatasetsData } from "./DatasetsFeature.mocks"
import type { UseDatasetsFeatureReturn } from "./useDatasetsFeature.d"

/** How long a mock run takes, in milliseconds. */
const RUN_MS = 3000

export function useDatasetsFeatureMock(overrides?: Partial<UseDatasetsFeatureReturn>): UseDatasetsFeatureReturn {
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [datasets, setDatasets] = React.useState<DatasetData[]>(mockDatasetsData)
  const [error, setError] = React.useState<string | null>(null)

  /** Starts a run: it shows Running, then completes with its grades. */
  const run = (datasetId: string, kind: "baseline" | "improved") => {
    const dataset = datasets.find((d) => d.id === datasetId)
    if (!dataset?.examples.length) return
    const n = dataset.experiments.filter((e) => e.kind === kind).length + 1
    const id = `dx_${kind}_${Date.now().toString(36)}`
    const startedAt = new Date().toISOString()
    const passes = dataset.examples.map((_, i) => (kind === "improved" ? [1, 1, i % 4 === 3 ? 0 : 1] : [i % 2, i % 2, 1]))
    const done = mockDatasetExperiment(id, `${kind}-${n}`, kind, passes, startedAt)
    const running = { ...done, status: "running" as const, done: 0, rows: done.rows.map((r) => ({ ...r, outputs: [], scores: { "business-model:1": [null, null, null], "orchestrator:2": [null, null, null] } })) }
    setDatasets((ds) => ds.map((d) => (d.id === datasetId ? { ...d, experiments: [...d.experiments, running] } : d)))
    window.setTimeout(() => setDatasets((ds) => ds.map((d) => (d.id === datasetId ? { ...d, experiments: d.experiments.map((e) => (e.id === id ? done : e)) } : d))), RUN_MS)
  }

  return {
    datasets: mockDatasetSummaries.map((s) => {
      const d = datasets.find((x) => x.id === s.id)
      const last = d?.experiments[d.experiments.length - 1]
      return { ...s, lastRun: last ? last.name : null }
    }),
    dataset: datasets.find((d) => d.id === openId) ?? null,
    error,
    onOpenDataset: setOpenId,
    onBack: () => setOpenId(null),
    onRunBaseline: (id) => run(id, "baseline"),
    onRunImproved: (id) => run(id, "improved"),
    onApprove: () => setError(null),
    ...overrides,
  }
}
