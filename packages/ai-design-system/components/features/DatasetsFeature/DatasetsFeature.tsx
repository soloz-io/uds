import * as React from "react"
import { DatasetDetail, ExperimentCompare, ExperimentDetail, baselineForExperiment } from "@/components/blocks/EvalDatasetViews"
import { AppBreadcrumb } from "@/components/composites/AppBreadcrumb"
import { EnhancedDataTable } from "@/components/composites/DataTable"
import { DYNAMIC_TABLE_SCHEMA_VERSION, dynamicTableSchema } from "ui-schema-contracts"
import { cn } from "@/lib/utils"
import type { DatasetsFeatureProps } from "./useDatasetsFeature.d"

const DATASETS_TABLE = dynamicTableSchema.parse({
  schemaVersion: DYNAMIC_TABLE_SCHEMA_VERSION,
  rowKey: "id",
  enableRowSelection: false,
  enablePagination: true,
  emptyMessage: "No dataset yet: label turns in an annotation queue and add them to a dataset.",
  columns: [
    { key: "name", label: "Name" },
    { key: "pack", label: "Pack", width: 180 },
    { key: "examples", label: "Examples", width: 120 },
    { key: "lastRun", label: "Last run", width: 320 },
  ],
})

/**
 * The pack's behavior datasets (together, its golden dataset): the list, and
 * one dataset with its examples, Run baseline / Run improved, each run per
 * example, and two runs compared side by side with Approve result.
 */
export const DatasetsFeature = React.memo<DatasetsFeatureProps>(
  ({ datasets, dataset, loading = false, error, onOpenDataset, onBack, onRunBaseline, onRunImproved, onApprove, onOpenSession, openRunId, className }) => {
    const [experimentId, setExperimentId] = React.useState<string | null>(null)
    const [comparing, setComparing] = React.useState<{ a: string; b: string } | null>(null)
    const datasetId = dataset?.id ?? null
    React.useEffect(() => {
      setExperimentId(null)
      setComparing(null)
    }, [datasetId])
    // After the reset above: a link naming a run opens it.
    React.useEffect(() => {
      if (openRunId) setExperimentId(openRunId)
    }, [openRunId, datasetId])

    if (dataset) {
      const experiment = dataset.experiments.find((e) => e.id === experimentId) ?? null
      const a = comparing ? dataset.experiments.find((e) => e.id === comparing.a) : undefined
      const b = comparing ? dataset.experiments.find((e) => e.id === comparing.b) : undefined
      const toDataset = (ev: React.MouseEvent) => {
        ev.preventDefault()
        setExperimentId(null)
        setComparing(null)
      }
      let body: React.ReactNode
      if (a && b) {
        const blocked =
          a.kind !== "baseline" || b.kind !== "improved"
            ? "Compare a baseline with an improved run to approve."
            : a.status !== "completed" || b.status !== "completed"
              ? "Both runs must finish first."
              : null
        body = <ExperimentCompare a={a} b={b} approveBlockedReason={blocked} onApprove={onApprove ? () => onApprove(dataset.id, a.id, b.id) : undefined} />
      } else if (experiment) {
        body = (
          <ExperimentDetail
            experiment={experiment}
            baseline={baselineForExperiment(dataset.experiments, experiment)}
            onOpenSession={onOpenSession}
            compareOptions={dataset.experiments.filter((e) => e.id !== experiment.id && e.status === "completed").map((e) => ({ id: e.id, name: e.name }))}
            onCompare={(other) => {
              const o = dataset.experiments.find((e) => e.id === other)
              // A is the baseline and B the improved run, whichever was opened first.
              setComparing(o && o.kind === "baseline" && experiment.kind !== "baseline" ? { a: other, b: experiment.id } : { a: experiment.id, b: other })
            }}
          />
        )
      } else {
        body = (
          <DatasetDetail
            dataset={dataset}
            onRunBaseline={onRunBaseline ? () => onRunBaseline(dataset.id) : undefined}
            onRunImproved={onRunImproved ? () => onRunImproved(dataset.id) : undefined}
            onOpenExperiment={setExperimentId}
          />
        )
      }
      return (
        <div className={cn("flex h-full min-h-0 w-full flex-col bg-background", className)}>
          <div className="border-b px-4 py-2">
            <AppBreadcrumb
              items={[
                {
                  label: "Datasets",
                  onClick: (ev) => {
                    ev.preventDefault()
                    onBack?.()
                  },
                },
                experiment || (a && b) ? { label: dataset.name, onClick: toDataset } : { label: dataset.name, isCurrentPage: true },
                ...(a && b ? [{ label: `${a.name} vs ${b.name}`, isCurrentPage: true }] : experiment ? [{ label: experiment.name, isCurrentPage: true }] : []),
              ]}
            />
          </div>
          {error && <p className="border-b px-4 py-2 text-sm text-destructive">{error}</p>}
          <div className="min-h-0 flex-1 overflow-auto p-4">{body}</div>
        </div>
      )
    }

    return (
      <div className={cn("h-full w-full overflow-auto bg-background p-4", className)}>
        <div className="mb-4 grid gap-1">
          <h1 className="text-lg font-semibold">Datasets</h1>
          <p className="text-sm text-muted-foreground">One dataset per behavior: examples with a prompt and an expected output, run on the production instructions and on the improver&apos;s build.</p>
        </div>
        {error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : loading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : (
          <EnhancedDataTable
            data={datasets.map((d) => ({ id: d.id, name: d.name, pack: d.pack, examples: String(d.examples), lastRun: d.lastRun ?? "—" }))}
            tableSchema={DATASETS_TABLE}
            rowActions={[]}
            handlers={{ onRowClick: (row) => onOpenDataset?.(String(row.id)) }}
          />
        )}
      </div>
    )
  },
)

DatasetsFeature.displayName = "DatasetsFeature"
