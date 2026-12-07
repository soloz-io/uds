"use client"

import * as React from "react"
import { Badge } from "@/components/primitives/Badge"
import { Button } from "@/components/primitives/Button"
import { Label } from "@/components/primitives/Label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/primitives/Select"
import { EnhancedDataTable, type DashboardRow } from "@/components/composites/DataTable"
import { ConfirmDialog } from "@/components/composites/ConfirmDialog"
import { DYNAMIC_TABLE_SCHEMA_VERSION, dynamicTableSchema } from "ui-schema-contracts"
import { cn } from "@/lib/utils"

// ── Data ────────────────────────────────────────────────────────────────────

export interface DatasetExample {
  id: string
  input: string
  reference: string
}

export interface ExperimentResultRow {
  exampleId: string
  input: string
  reference: string
  /** Per repetition. */
  outputs: string[]
  /** Per evaluator key, per repetition: 1 pass, 0 fail, null not graded yet. */
  scores: Record<string, Array<number | null>>
}

export interface DatasetExperimentData {
  id: string
  name: string
  kind: "baseline" | "improved"
  status: "running" | "completed" | "failed"
  error?: string | null
  startedAt: string
  done: number
  total: number
  repetitions: number
  evaluators: string[]
  rows: ExperimentResultRow[]
}

export interface DatasetData {
  id: string
  name: string
  description?: string | null
  examples: DatasetExample[]
  experiments: DatasetExperimentData[]
  /** Why "Run improved" can't run yet; null when it can. */
  improvedBlockedReason?: string | null
}

// ── Helpers ─────────────────────────────────────────────────────────────────

const tableSchema = (columns: Array<Record<string, unknown>>, emptyMessage: string) =>
  dynamicTableSchema.parse({ schemaVersion: DYNAMIC_TABLE_SCHEMA_VERSION, rowKey: "id", enableRowSelection: false, enablePagination: true, emptyMessage, columns })

const KIND_TEXT = { baseline: "Baseline", improved: "Improved" } as const
const STATUS_TEXT = { running: "Running", completed: "Completed", failed: "Failed" } as const

const graded = (values: Array<number | null>) => values.filter((v): v is number => v !== null)

/** The mean score of one evaluator over every graded repetition of every row, or null when none is graded. */
export function evaluatorAverage(experiment: DatasetExperimentData, key: string): number | null {
  const all = experiment.rows.flatMap((r) => graded(r.scores[key] ?? []))
  return all.length ? all.reduce((a, b) => a + b, 0) / all.length : null
}

/** A row's mean on one evaluator across its repetitions. */
const rowMean = (row: ExperimentResultRow | undefined, key: string): number | null => {
  const g = graded(row?.scores[key] ?? [])
  return g.length ? g.reduce((a, b) => a + b, 0) / g.length : null
}

const avgText = (v: number | null) => (v === null ? "—" : v.toFixed(2))
const scoreText = (v: number | null | undefined) => (v === null || v === undefined ? "—" : v === 1 ? "pass" : v === 0 ? "fail" : v.toFixed(2))

// ── Dataset ─────────────────────────────────────────────────────────────────

export interface DatasetDetailProps {
  dataset: DatasetData
  onRunBaseline?: () => void
  onRunImproved?: () => void
  onOpenExperiment?: (experimentId: string) => void
  className?: string
}

const EXAMPLES_TABLE = tableSchema(
  [
    { key: "number", label: "#", width: 60, sortable: false },
    { key: "input", label: "Input" },
    { key: "reference", label: "Reference output" },
  ],
  "No examples yet: annotate turns and add them to this dataset.",
)

/**
 * A behavior dataset: its examples (input and reference output), the two runs
 * a person starts on it (Run baseline on the production instructions, Run
 * improved on the improver's candidate), and its experiments.
 */
export function DatasetDetail({ dataset, onRunBaseline, onRunImproved, onOpenExperiment, className }: DatasetDetailProps) {
  const running = dataset.experiments.some((e) => e.status === "running")
  const evaluators = React.useMemo(
    () => [...new Set(dataset.experiments.flatMap((e) => e.evaluators))],
    [dataset.experiments],
  )
  const experimentsTable = React.useMemo(
    () =>
      tableSchema(
        [
          { key: "name", label: "Experiment" },
          { key: "kind", label: "Kind", renderType: "badge", width: 110 },
          { key: "status", label: "Status", renderType: "status", width: 130 },
          ...evaluators.map((k) => ({ key: `avg:${k}`, label: `${k} (avg)`, width: 170 })),
          { key: "startedAt", label: "Started", renderType: "datetime", width: 180 },
        ],
        "No experiment yet: run the baseline first.",
      ),
    [evaluators],
  )
  const empty = dataset.examples.length === 0
  return (
    <div className={cn("grid gap-6", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <h2 className="text-lg font-semibold">{dataset.name}</h2>
          {dataset.description && <p className="text-sm text-muted-foreground">{dataset.description}</p>}
          <p className="text-sm text-muted-foreground">
            {dataset.examples.length} example{dataset.examples.length === 1 ? "" : "s"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={onRunBaseline} disabled={!onRunBaseline || empty || running}>
            Run baseline
          </Button>
          <span title={dataset.improvedBlockedReason ?? undefined}>
            <Button onClick={onRunImproved} disabled={!onRunImproved || empty || running || Boolean(dataset.improvedBlockedReason)}>
              Run improved
            </Button>
          </span>
        </div>
      </div>
      {dataset.improvedBlockedReason && <p className="-mt-4 text-sm text-muted-foreground">{dataset.improvedBlockedReason}</p>}

      <section className="grid gap-2" aria-label="Examples">
        <div className="text-sm font-medium">Examples</div>
        <EnhancedDataTable
          data={dataset.examples.map((e, i) => ({ id: e.id, number: i + 1, input: e.input, reference: e.reference }))}
          tableSchema={EXAMPLES_TABLE}
          rowActions={[]}
        />
      </section>

      <section className="grid gap-2" aria-label="Experiments">
        <div className="text-sm font-medium">Experiments</div>
        <EnhancedDataTable
          data={[...dataset.experiments].reverse().map((e) => ({
            id: e.id,
            name: e.name,
            kind: KIND_TEXT[e.kind],
            status: e.status === "running" ? `Running · ${e.done} of ${e.total}` : STATUS_TEXT[e.status],
            ...Object.fromEntries(evaluators.map((k) => [`avg:${k}`, e.evaluators.includes(k) ? avgText(evaluatorAverage(e, k)) : "—"])),
            startedAt: e.startedAt,
          }))}
          tableSchema={experimentsTable}
          rowActions={[]}
          handlers={{ onRowClick: (row) => onOpenExperiment?.(String(row.id)) }}
        />
      </section>
    </div>
  )
}

// ── Experiment ──────────────────────────────────────────────────────────────

export interface ExperimentDetailProps {
  experiment: DatasetExperimentData
  /** The dataset's other completed experiments, to compare with. */
  compareOptions?: Array<{ id: string; name: string }>
  onCompare?: (otherExperimentId: string) => void
  className?: string
}

/**
 * One experiment: per example its input, reference output and output, and one
 * column per evaluator with the evaluator's average in its header. A repeated
 * run shows one repetition at a time.
 */
export function ExperimentDetail({ experiment, compareOptions = [], onCompare, className }: ExperimentDetailProps) {
  const [repetition, setRepetition] = React.useState(0)
  const [other, setOther] = React.useState<string>("")
  const [prevExperimentId, setPrevExperimentId] = React.useState(experiment.id)
  if (experiment.id !== prevExperimentId) {
    setPrevExperimentId(experiment.id)
    setRepetition(0)
  }
  const schema = React.useMemo(
    () =>
      tableSchema(
        [
          { key: "number", label: "#", width: 60, sortable: false },
          { key: "input", label: "Inputs" },
          { key: "reference", label: "Reference output" },
          { key: "output", label: "Output" },
          ...experiment.evaluators.map((k) => ({ key: `score:${k}`, label: `${k} · ${avgText(evaluatorAverage(experiment, k))} avg`, width: 200 })),
        ],
        "No results yet.",
      ),
    [experiment],
  )
  const rows: DashboardRow[] = experiment.rows.map((r, i) => ({
    id: r.exampleId,
    number: i + 1,
    input: r.input,
    reference: r.reference,
    output: r.outputs[repetition] ?? "—",
    ...Object.fromEntries(experiment.evaluators.map((k) => [`score:${k}`, scoreText(r.scores[k]?.[repetition])])),
  }))
  return (
    <div className={cn("grid gap-4", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">{experiment.name}</h2>
            <Badge variant="outline">{KIND_TEXT[experiment.kind]}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {experiment.done} / {experiment.total} runs · {STATUS_TEXT[experiment.status]}
            {experiment.error ? ` · ${experiment.error}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          {experiment.repetitions > 1 && (
            <div className="grid gap-1">
              <Label htmlFor={`rep-${experiment.id}`} className="text-xs text-muted-foreground">
                Repetition
              </Label>
              <Select value={String(repetition)} onValueChange={(v) => setRepetition(Number(v))}>
                <SelectTrigger id={`rep-${experiment.id}`} className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: experiment.repetitions }, (_, i) => (
                    <SelectItem key={i} value={String(i)}>
                      {i + 1} / {experiment.repetitions}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {onCompare && (
            <div className="flex items-end gap-2">
              <div className="grid gap-1">
                <Label htmlFor={`cmp-${experiment.id}`} className="text-xs text-muted-foreground">
                  Compare with
                </Label>
                <Select value={other} onValueChange={setOther} disabled={!compareOptions.length}>
                  <SelectTrigger id={`cmp-${experiment.id}`} className="w-56">
                    <SelectValue placeholder={compareOptions.length ? "Select an experiment" : "No other experiment"} />
                  </SelectTrigger>
                  <SelectContent>
                    {compareOptions.map((o) => (
                      <SelectItem key={o.id} value={o.id}>
                        {o.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={() => other && onCompare(other)} disabled={!other}>
                Compare
              </Button>
            </div>
          )}
        </div>
      </div>
      <EnhancedDataTable data={rows} tableSchema={schema} rowActions={[]} />
    </div>
  )
}

// ── Compare ─────────────────────────────────────────────────────────────────

export interface ExperimentCompareProps {
  /** A: the baseline, B: the improved run, on the same dataset. */
  a: DatasetExperimentData
  b: DatasetExperimentData
  /** Approves B's result; absent hides the action. */
  onApprove?: () => void
  /** Why approving isn't possible yet (e.g. B is not an improved run, or a run is unfinished); null when it is. */
  approveBlockedReason?: string | null
  className?: string
}

const changeOf = (a: number | null, b: number | null) => (a === null || b === null ? "—" : b > a ? "Fixed" : b < a ? "Regressed" : "Same")

/**
 * Two experiments on the same dataset side by side: per example its input,
 * reference output, output A and output B, each evaluator's score on A and B,
 * and whether the example was fixed or regressed. Approving B's result marks
 * the pull request ready, after a confirmation.
 */
export function ExperimentCompare({ a, b, onApprove, approveBlockedReason, className }: ExperimentCompareProps) {
  const [confirming, setConfirming] = React.useState(false)
  const evaluators = React.useMemo(
    () => [...new Set([...a.evaluators, ...b.evaluators])],
    [a.evaluators, b.evaluators],
  )
  const schema = React.useMemo(
    () =>
      tableSchema(
        [
          { key: "number", label: "#", width: 60, sortable: false },
          { key: "input", label: "Inputs" },
          { key: "reference", label: "Reference output" },
          { key: "outputA", label: `Output A (${a.name})` },
          { key: "outputB", label: `Output B (${b.name})` },
          ...evaluators.flatMap((k) => [
            { key: `a:${k}`, label: `${k} A · ${avgText(evaluatorAverage(a, k))}`, width: 170 },
            { key: `b:${k}`, label: `${k} B · ${avgText(evaluatorAverage(b, k))}`, width: 170 },
            { key: `change:${k}`, label: `${k} change`, width: 140 },
          ]),
        ],
        "No examples to compare.",
      ),
    [a, b, evaluators],
  )
  const byId = new Map(b.rows.map((r) => [r.exampleId, r]))
  let fixed = 0
  let regressed = 0
  const rows: DashboardRow[] = []
  for (let i = 0; i < a.rows.length; i++) {
    const ra = a.rows[i]
    const rb = byId.get(ra.exampleId)
    const cells: Record<string, string> = {}
    for (const k of evaluators) {
      const ma = rowMean(ra, k)
      const mb = rowMean(rb, k)
      const change = changeOf(ma, mb)
      if (change === "Fixed") fixed += 1
      if (change === "Regressed") regressed += 1
      cells[`a:${k}`] = avgText(ma)
      cells[`b:${k}`] = avgText(mb)
      cells[`change:${k}`] = change
    }
    rows.push({
      id: ra.exampleId,
      number: i + 1,
      input: ra.input,
      reference: ra.reference,
      outputA: ra.outputs[0] ?? "—",
      outputB: rb?.outputs[0] ?? "—",
      ...cells,
    })
  }
  return (
    <div className={cn("grid gap-4", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <h2 className="text-lg font-semibold">
            {a.name} vs {b.name}
          </h2>
          <p className="text-sm text-muted-foreground">
            {evaluators.map((k) => `${k}: ${avgText(evaluatorAverage(a, k))} → ${avgText(evaluatorAverage(b, k))}`).join(" · ")} · {fixed} fixed · {regressed}{" "}
            regressed
          </p>
        </div>
        {onApprove && (
          <span title={approveBlockedReason ?? undefined}>
            <Button onClick={() => setConfirming(true)} disabled={Boolean(approveBlockedReason)}>
              Approve result
            </Button>
          </span>
        )}
      </div>
      {approveBlockedReason && onApprove && <p className="-mt-2 text-sm text-muted-foreground">{approveBlockedReason}</p>}
      <EnhancedDataTable data={rows} tableSchema={schema} rowActions={[]} />
      {onApprove && (
        <ConfirmDialog
          open={confirming}
          onOpenChange={setConfirming}
          title={`Approve ${b.name}?`}
          description={
            <ul className="list-disc space-y-1 pl-5">
              <li>The improver&apos;s pull request is marked ready for review with these instructions.</li>
              <li>CI runs the pack&apos;s evals on it.</li>
              <li>
                {fixed} example{fixed === 1 ? "" : "s"} fixed and {regressed} regressed against {a.name}.
              </li>
            </ul>
          }
          confirmLabel="Approve result"
          onConfirm={() => {
            onApprove()
            setConfirming(false)
          }}
        />
      )}
    </div>
  )
}
