"use client"

import * as React from "react"
import { Badge } from "@/components/primitives/Badge"
import { Button } from "@/components/primitives/Button"
import { Icon } from "@/components/primitives/Icon"
import { Input } from "@/components/primitives/Input"
import { Label } from "@/components/primitives/Label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/primitives/Select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/primitives/Table"
import { EnhancedDataTable } from "@/components/composites/DataTable"
import { ConfirmDialog } from "@/components/composites/ConfirmDialog"
import { DashboardChart } from "@/components/composites/DashboardChart"
import { DYNAMIC_TABLE_SCHEMA_VERSION, dynamicTableSchema } from "ui-schema-contracts"
import { cn } from "@/lib/utils"

// ── Data ────────────────────────────────────────────────────────────────────

export interface DatasetExample {
  id: string
  input: string
  reference: string
}

export interface DatasetCriterion {
  /** Unique key within an experiment: "<agent>:<id>" (or "platform:<id>" when agent is absent). */
  key: string
  id: number
  agent: string | null
  category: string | null
  name: string
  suite?: "guardrail" | "north-star"
}

export interface ExperimentResultRow {
  exampleId: string
  input: string
  reference: string
  /** Per repetition. */
  outputs: string[]
  /** Per criterion key, per repetition: 1 pass, 0 fail, null N/A or not graded yet. */
  scores: Record<string, Array<number | null>>
  /** Per criterion key, per repetition: judge/check reasoning text. */
  reasonings?: Record<string, Array<string | null>>
  /** Per repetition: the replay session that produced the output, null before it starts. */
  sessions?: Array<string | null>
}

export interface DatasetExperimentData {
  id: string
  name: string
  kind: "baseline" | "improved"
  status: "running" | "completed" | "failed" | "cancelled"
  error?: string | null
  startedAt: string
  done: number
  total: number
  repetitions: number
  /** Frozen dataset version evaluated by this run, used to pair improved runs with their baseline. */
  datasetVersion?: number
  /** Criteria evaluated in this run, each identified by agent and criterion id. */
  criteria?: DatasetCriterion[]
  /** Legacy list of evaluator keys (kept optional for backwards compatibility). */
  evaluators?: string[]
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
const STATUS_TEXT = { running: "Running", completed: "Completed", failed: "Failed", cancelled: "Cancelled" } as const

const graded = (values: Array<number | null>) => values.filter((v): v is number => v !== null)

/** Normalizes criteria metadata for an experiment (supports both new `criteria` and legacy `evaluators`). */
export function criteriaOf(experiment: DatasetExperimentData): DatasetCriterion[] {
  if (experiment.criteria && experiment.criteria.length > 0) return experiment.criteria
  return (experiment.evaluators ?? []).map((k, i) => ({
    key: k,
    id: i + 1,
    agent: null,
    category: null,
    name: k,
  }))
}

/** Deduplicated union of criteria across two experiments, preserving canonical order. */
function mergeCriteria(a: DatasetExperimentData, b: DatasetExperimentData): DatasetCriterion[] {
  const map = new Map<string, DatasetCriterion>()
  for (const c of criteriaOf(a)) if (!map.has(c.key)) map.set(c.key, c)
  for (const c of criteriaOf(b)) if (!map.has(c.key)) map.set(c.key, c)
  return [...map.values()]
}

export interface PassStats {
  passes: number
  applicable: number
  rate: number | null
}

/** Passes, applicable verdicts, and mean pass rate for one criterion key in an experiment. */
export function criterionStats(experiment: DatasetExperimentData | null | undefined, key: string): PassStats {
  if (!experiment) return { passes: 0, applicable: 0, rate: null }
  const all = experiment.rows.flatMap((r) => graded(r.scores[key] ?? []))
  if (!all.length) return { passes: 0, applicable: 0, rate: null }
  const passes = all.reduce((a, b) => a + b, 0)
  return { passes, applicable: all.length, rate: passes / all.length }
}

/** Passes over applicable verdicts across all criteria of an experiment. */
export function experimentPassRate(experiment: DatasetExperimentData): PassStats {
  const criteria = criteriaOf(experiment)
  let passes = 0
  let applicable = 0
  for (const c of criteria) {
    const s = criterionStats(experiment, c.key)
    passes += s.passes
    applicable += s.applicable
  }
  return { passes, applicable, rate: applicable ? passes / applicable : null }
}

/** Finds the completed baseline experiment that an improved experiment runs against. */
export function baselineForExperiment(
  experiments: DatasetExperimentData[],
  target: DatasetExperimentData,
): DatasetExperimentData | null {
  if (target.kind === "baseline") return null
  const idx = experiments.findIndex((e) => e.id === target.id)
  const preceding = (idx >= 0 ? experiments.slice(0, idx) : experiments).filter(
    (e) => e.kind === "baseline" && e.status === "completed",
  )
  const allBaselines = experiments.filter((e) => e.kind === "baseline" && e.status === "completed")
  if (target.datasetVersion !== undefined) {
    const versionMatch =
      [...preceding].reverse().find((b) => b.datasetVersion === target.datasetVersion) ??
      [...allBaselines].reverse().find((b) => b.datasetVersion === target.datasetVersion)
    if (versionMatch) return versionMatch
  }
  return preceding[preceding.length - 1] ?? allBaselines[allBaselines.length - 1] ?? null
}

/** Number of criteria in `experiment` whose pass rate fell below `baseline`, or null when not comparable. */
export function criteriaBelowBaseline(
  experiment: DatasetExperimentData,
  baseline: DatasetExperimentData | null,
): number | null {
  if (experiment.kind === "baseline" || !baseline) return null
  const criteria = criteriaOf(experiment)
  let comparable = false
  let below = 0
  for (const c of criteria) {
    const base = criterionStats(baseline, c.key).rate
    const cur = criterionStats(experiment, c.key).rate
    if (base === null || cur === null) continue
    comparable = true
    if (cur < base - 1e-9) below += 1
  }
  return comparable ? below : null
}

/** The mean score of one evaluator over every graded repetition of every row, or null when none is graded. */
export function evaluatorAverage(experiment: DatasetExperimentData, key: string): number | null {
  return criterionStats(experiment, key).rate
}

/** A row's mean on one criterion across its repetitions. */
const rowMean = (row: ExperimentResultRow | undefined, key: string): number | null => {
  const g = graded(row?.scores[key] ?? [])
  return g.length ? g.reduce((a, b) => a + b, 0) / g.length : null
}

const pctText = (rate: number | null) => (rate === null ? "—" : `${Math.round(rate * 100)}%`)
const fractionRateText = (s: PassStats) => (s.applicable ? `${s.passes}/${s.applicable} (${pctText(s.rate)})` : "—")
const pctFractionText = (s: PassStats) => (s.applicable ? `${pctText(s.rate)} (${s.passes}/${s.applicable})` : "—")
const scoreText = (v: number | null | undefined) => (v === null || v === undefined ? "—" : v === 1 ? "pass" : v === 0 ? "fail" : v.toFixed(2))
const agentLabel = (agent: string | null) => agent ?? "platform"

function deltaSummary(baseRate: number | null, curRate: number | null): {
  delta: number | null
  label: string
  tone: "positive" | "negative" | "neutral"
} {
  if (baseRate === null || curRate === null) return { delta: null, label: "—", tone: "neutral" }
  const delta = curRate - baseRate
  const pts = Math.round(delta * 100)
  if (delta > 1e-9) return { delta, label: `+${pts} pts`, tone: "positive" }
  if (delta < -1e-9) return { delta, label: `${pts} pts`, tone: "negative" }
  return { delta: 0, label: "0 pts", tone: "neutral" }
}

const changeOf = (a: number | null, b: number | null) => (a === null || b === null ? "—" : b > a ? "Fixed" : b < a ? "Regressed" : "Same")

function StatusIndicator({ status, label }: { status: DatasetExperimentData["status"]; label: string }) {
  return (
    <Badge variant="outline" className="gap-1.5 px-1.5 font-normal text-muted-foreground">
      {status === "completed" && <span className="size-2 shrink-0 rounded-full bg-emerald-500" />}
      {status === "failed" && <span className="size-2 shrink-0 rounded-full bg-rose-500" />}
      {status === "cancelled" && <span className="size-2 shrink-0 rounded-full bg-muted-foreground" />}
      {status === "running" && <Icon name="loader-2" size="xs" className="shrink-0 animate-spin text-amber-500" />}
      <span>{label}</span>
    </Badge>
  )
}

function ScoreBadge({ score }: { score: number | null | undefined }) {
  if (score === 1) {
    return (
      <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 font-mono text-xs text-emerald-700 dark:text-emerald-300">
        pass
      </Badge>
    )
  }
  if (score === 0) {
    return (
      <Badge variant="outline" className="border-rose-500/40 bg-rose-500/10 font-mono text-xs text-rose-700 dark:text-rose-300">
        fail
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className="font-mono text-xs text-muted-foreground">
      —
    </Badge>
  )
}

function DeltaCell({ baseRate, curRate }: { baseRate: number | null; curRate: number | null }) {
  const { label, tone } = deltaSummary(baseRate, curRate)
  if (tone === "positive") {
    return <span className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">{label}</span>
  }
  if (tone === "negative") {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-rose-600 dark:text-rose-400">
        <Icon name="trending-down" size="xs" />
        <span>{label}</span>
      </span>
    )
  }
  return <span className="font-mono text-xs text-muted-foreground">{label}</span>
}

type SortDir = "asc" | "desc"

function SortableHeaderButton({
  label,
  active,
  dir,
  align = "left",
  onClick,
}: {
  label: string
  active: boolean
  dir: SortDir
  align?: "left" | "right"
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1 font-medium text-foreground hover:text-foreground/80",
        align === "right" && "ml-auto flex-row-reverse",
      )}
    >
      <span>{label}</span>
      <Icon
        name={active ? (dir === "asc" ? "arrow-up" : "arrow-down") : "chevrons-up-down"}
        size="xs"
        className={cn("shrink-0", active ? "text-foreground" : "text-muted-foreground/60")}
      />
    </button>
  )
}

// ── Shared Criteria Table (rows = criteria, grouped by agent & sortable) ────

type CriteriaSortKey = "agent" | "category" | "name" | "primaryRate" | "secondaryRate" | "delta"

interface CriterionRowEntry {
  criterion: DatasetCriterion
  primary: PassStats
  secondary: PassStats | null
  delta: number | null
}

function compareEntries(a: CriterionRowEntry, b: CriterionRowEntry, key: CriteriaSortKey, dir: SortDir): number {
  const mult = dir === "asc" ? 1 : -1
  const cmpStr = (x: string, y: string) => x.localeCompare(y) * mult
  const cmpNum = (x: number | null, y: number | null) => {
    if (x === null && y === null) return 0
    if (x === null) return 1
    if (y === null) return -1
    return (x - y) * mult
  }
  switch (key) {
    case "agent":
      return cmpStr(agentLabel(a.criterion.agent), agentLabel(b.criterion.agent)) || a.criterion.id - b.criterion.id
    case "category":
      return cmpStr(a.criterion.category ?? "", b.criterion.category ?? "") || a.criterion.name.localeCompare(b.criterion.name)
    case "name":
      return cmpStr(a.criterion.name, b.criterion.name)
    case "primaryRate":
      return cmpNum(a.primary.rate, b.primary.rate)
    case "secondaryRate":
      return cmpNum(a.secondary?.rate ?? null, b.secondary?.rate ?? null)
    case "delta":
      return cmpNum(a.delta, b.delta)
  }
}

interface CriteriaBreakdownTableProps {
  title: string
  entries: CriterionRowEntry[]
  mode: "detail" | "compare"
  selectedCriterionKey?: string | null
  onSelectCriterion?: (key: string) => void
}

function CriteriaBreakdownTable({
  title,
  entries,
  mode,
  selectedCriterionKey,
  onSelectCriterion,
}: CriteriaBreakdownTableProps) {
  const [groupByAgent, setGroupByAgent] = React.useState(true)
  const [filter, setFilter] = React.useState("")
  const [sortKey, setSortKey] = React.useState<CriteriaSortKey>("agent")
  const [sortDir, setSortDir] = React.useState<SortDir>("asc")

  const toggleSort = (key: CriteriaSortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    else {
      setSortKey(key)
      setSortDir("asc")
    }
  }

  const filtered = React.useMemo(() => {
    const q = filter.trim().toLowerCase()
    if (!q) return entries
    return entries.filter(
      ({ criterion }) =>
        agentLabel(criterion.agent).toLowerCase().includes(q) ||
        (criterion.category ?? "").toLowerCase().includes(q) ||
        criterion.name.toLowerCase().includes(q),
    )
  }, [entries, filter])

  const sorted = React.useMemo(
    () => [...filtered].sort((a, b) => compareEntries(a, b, sortKey, sortDir)),
    [filtered, sortKey, sortDir],
  )

  const groups = React.useMemo(() => {
    const map = new Map<string, CriterionRowEntry[]>()
    for (const entry of sorted) {
      const groupKey = agentLabel(entry.criterion.agent)
      const list = map.get(groupKey) ?? []
      list.push(entry)
      map.set(groupKey, list)
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [sorted])

  const colCount = mode === "compare" ? 6 : 5

  const renderRow = (entry: CriterionRowEntry) => {
    const { criterion, primary, secondary } = entry
    const selected = selectedCriterionKey === criterion.key
    return (
      <TableRow
        key={criterion.key}
        onClick={onSelectCriterion ? () => onSelectCriterion(criterion.key) : undefined}
        className={cn(
          onSelectCriterion && "cursor-pointer",
          selected && "bg-muted/60",
        )}
      >
        <TableCell className="text-xs font-medium text-muted-foreground">{agentLabel(criterion.agent)}</TableCell>
        <TableCell className="text-xs text-muted-foreground">{criterion.category ?? "—"}</TableCell>
        <TableCell>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-sm font-medium">{criterion.name}</span>
            {criterion.id > 0 && (
              <span className="font-mono text-[11px] text-muted-foreground">#{criterion.id}</span>
            )}
            {criterion.suite === "guardrail" && (
              <Badge variant="outline" className="px-1 py-0 text-[10px] font-normal">
                guardrail
              </Badge>
            )}
          </div>
        </TableCell>
        <TableCell className="text-right font-mono text-xs tabular-nums">{fractionRateText(primary)}</TableCell>
        {mode === "compare" && (
          <TableCell className="text-right font-mono text-xs tabular-nums">
            {fractionRateText(secondary ?? { passes: 0, applicable: 0, rate: null })}
          </TableCell>
        )}
        <TableCell className="text-right tabular-nums">
          {mode === "compare" ? (
            <DeltaCell baseRate={primary.rate} curRate={secondary?.rate ?? null} />
          ) : (
            <DeltaCell baseRate={secondary?.rate ?? null} curRate={primary.rate} />
          )}
        </TableCell>
      </TableRow>
    )
  }

  return (
    <section className="grid gap-2" aria-label={title}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-medium">{title}</h3>
          <span className="text-xs text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? "criterion" : "criteria"}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {entries.length > 5 && (
            <Input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter criteria…"
              aria-label="Filter criteria"
              className="h-8 w-52 text-xs"
            />
          )}
          <Button
            variant={groupByAgent ? "secondary" : "outline"}
            size="sm"
            className="h-8 gap-1.5 text-xs"
            aria-pressed={groupByAgent}
            onClick={() => setGroupByAgent((g) => !g)}
          >
            <Icon name="layers" size="xs" />
            <span>Group by agent</span>
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader className="bg-muted/60">
            <TableRow>
              <TableHead className="w-[160px]">
                <SortableHeaderButton label="Agent" active={sortKey === "agent"} dir={sortDir} onClick={() => toggleSort("agent")} />
              </TableHead>
              <TableHead className="w-[140px]">
                <SortableHeaderButton label="Category" active={sortKey === "category"} dir={sortDir} onClick={() => toggleSort("category")} />
              </TableHead>
              <TableHead>
                <SortableHeaderButton label="Criterion" active={sortKey === "name"} dir={sortDir} onClick={() => toggleSort("name")} />
              </TableHead>
              <TableHead className="w-[150px] text-right">
                <SortableHeaderButton
                  label={mode === "compare" ? "Baseline rate" : "Pass rate"}
                  active={sortKey === "primaryRate"}
                  dir={sortDir}
                  align="right"
                  onClick={() => toggleSort("primaryRate")}
                />
              </TableHead>
              {mode === "compare" && (
                <TableHead className="w-[150px] text-right">
                  <SortableHeaderButton
                    label="Improved rate"
                    active={sortKey === "secondaryRate"}
                    dir={sortDir}
                    align="right"
                    onClick={() => toggleSort("secondaryRate")}
                  />
                </TableHead>
              )}
              <TableHead className="w-[160px] text-right">
                <SortableHeaderButton
                  label={mode === "compare" ? "Delta" : "Change from baseline"}
                  active={sortKey === "delta"}
                  dir={sortDir}
                  align="right"
                  onClick={() => toggleSort("delta")}
                />
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.length === 0 ? (
              <TableRow>
                <TableCell colSpan={colCount} className="h-20 text-center text-sm text-muted-foreground">
                  {entries.length === 0 ? "No criteria graded yet." : "No criteria match the filter."}
                </TableCell>
              </TableRow>
            ) : groupByAgent ? (
              groups.map(([agent, groupEntries]) => {
                const aggPasses = groupEntries.reduce((s, e) => s + e.primary.passes, 0)
                const aggApplicable = groupEntries.reduce((s, e) => s + e.primary.applicable, 0)
                const secPasses = groupEntries.reduce((s, e) => s + (e.secondary?.passes ?? 0), 0)
                const secApplicable = groupEntries.reduce((s, e) => s + (e.secondary?.applicable ?? 0), 0)
                return (
                  <React.Fragment key={agent}>
                    <TableRow className="bg-muted/35 hover:bg-muted/35">
                      <TableCell colSpan={colCount} className="py-1.5 text-xs font-semibold">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span>
                            {agent} · {groupEntries.length} {groupEntries.length === 1 ? "criterion" : "criteria"}
                          </span>
                          <span className="font-mono font-normal text-muted-foreground">
                            {mode === "compare"
                              ? `${fractionRateText({ passes: aggPasses, applicable: aggApplicable, rate: aggApplicable ? aggPasses / aggApplicable : null })} → ${fractionRateText({ passes: secPasses, applicable: secApplicable, rate: secApplicable ? secPasses / secApplicable : null })}`
                              : fractionRateText({ passes: aggPasses, applicable: aggApplicable, rate: aggApplicable ? aggPasses / aggApplicable : null })}
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                    {groupEntries.map(renderRow)}
                  </React.Fragment>
                )
              })
            ) : (
              sorted.map(renderRow)
            )}
          </TableBody>
        </Table>
      </div>
    </section>
  )
}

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
    { key: "input", label: "Prompt" },
    { key: "reference", label: "Expected output" },
  ],
  "No examples yet: annotate turns and add them to this dataset.",
)

/**
 * A behavior dataset: its examples (prompt and expected output), the two runs
 * a person starts on it (Run baseline on the production instructions, Run
 * improved on the improver's candidate), and its experiments list with six
 * fixed columns regardless of criterion count.
 */
export function DatasetDetail({ dataset, onRunBaseline, onRunImproved, onOpenExperiment, className }: DatasetDetailProps) {
  const running = dataset.experiments.some((e) => e.status === "running")
  const empty = dataset.examples.length === 0
  const experiments = React.useMemo(() => [...dataset.experiments].reverse(), [dataset.experiments])
  // The runs chart, as the Evals page's experiments chart: one point per completed run, in order,
  // its pass rate (%) beside the baseline it is compared with (muted), the best improved run emphasized.
  const chart = React.useMemo(() => {
    const pct = (s: PassStats) => (s.rate === null ? null : Math.round(s.rate * 1000) / 10)
    const done = dataset.experiments.filter((e) => e.status === "completed")
    const points = done.flatMap((e) => {
      const own = experimentPassRate(e)
      const rate = pct(own)
      if (rate === null) return []
      const base = e.kind === "baseline" ? null : baselineForExperiment(dataset.experiments, e)
      const baseStats = base ? experimentPassRate(base) : null
      const baseRate = baseStats ? pct(baseStats) : null
      return [
        {
          id: e.id,
          date: e.startedAt,
          desktop: rate,
          mobile: baseRate ?? rate,
          tick: e.name,
          kind: e.kind,
          label: `${e.name} · ${rate}% (${own.passes}/${own.applicable})${base && baseStats ? ` · vs ${base.name} ${baseRate}% (${baseStats.passes}/${baseStats.applicable})` : ""}`,
        },
      ]
    })
    const improved = points.filter((p) => p.kind === "improved")
    const best = improved.length ? improved.reduce((a, b) => (b.desktop >= a.desktop ? b : a)) : null
    const latest = improved[improved.length - 1]
    return {
      series: points.map(({ kind: _kind, ...p }) => ({ ...p, emphasized: p.id === best?.id })),
      description: best
        ? `Each run's pass rate (%) against the baseline it compares with. Best: ${best.label}`
        : "Each run's pass rate (%). Improved runs are added beside their baseline.",
      shortDescription: latest ? latest.label : best ? best.label : "",
    }
  }, [dataset.experiments])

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

      {chart.series.length > 0 && (
        <section className="h-56" aria-label="Runs analysis">
          <DashboardChart
            series={chart.series}
            title="Runs Analysis"
            description={chart.description}
            shortDescription={chart.shortDescription}
            timeRanges={[{ value: "10", label: "Last 10" }, { value: "20", label: "Last 20" }, { value: "30", label: "Last 30" }]}
            desktopLabel="Run"
            mobileLabel="Baseline"
            showMobile
            mobileColor="var(--muted-foreground)"
            filled={false}
            yDomain={["dataMin - 2", "dataMax + 2"]}
            xAxis="sequence"
            onPointClick={(point) => point.id && onOpenExperiment?.(point.id)}
            className="p-0"
            chartClassName="flex-1 min-h-[100px]"
          />
        </section>
      )}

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
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader className="bg-muted/60">
              <TableRow>
                <TableHead>Experiment</TableHead>
                <TableHead className="w-[110px]">Kind</TableHead>
                <TableHead className="w-[150px]">Status</TableHead>
                <TableHead className="w-[150px] text-right">Pass rate</TableHead>
                <TableHead className="w-[190px] text-right">Criteria below baseline</TableHead>
                <TableHead className="w-[190px]">Started</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {experiments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-sm text-muted-foreground">
                    No experiment yet: run the baseline first.
                  </TableCell>
                </TableRow>
              ) : (
                experiments.map((e) => {
                  const passRate = experimentPassRate(e)
                  const baseline = baselineForExperiment(dataset.experiments, e)
                  const below = criteriaBelowBaseline(e, baseline)
                  const statusLabel = e.status === "running" ? `Running · ${e.done} of ${e.total}` : STATUS_TEXT[e.status]
                  return (
                    <TableRow
                      key={e.id}
                      onClick={onOpenExperiment ? () => onOpenExperiment(e.id) : undefined}
                      onKeyDown={
                        onOpenExperiment
                          ? (ev) => {
                              if (ev.key === "Enter" || ev.key === " ") {
                                ev.preventDefault()
                                onOpenExperiment(e.id)
                              }
                            }
                          : undefined
                      }
                      tabIndex={onOpenExperiment ? 0 : undefined}
                      className={onOpenExperiment ? "cursor-pointer" : undefined}
                    >
                      <TableCell className="font-medium">{e.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="px-1.5 font-normal text-muted-foreground">
                          {KIND_TEXT[e.kind]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <StatusIndicator status={e.status} label={statusLabel} />
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">
                        {pctFractionText(passRate)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {below === null ? (
                          <span className="text-xs text-muted-foreground">—</span>
                        ) : below === 0 ? (
                          <span className="font-mono text-xs text-muted-foreground">0</span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1 rounded bg-rose-500/10 px-1.5 py-0.5 font-mono text-xs font-medium text-rose-600 dark:text-rose-400"
                            aria-label={`${below} criteria below baseline`}
                          >
                            <Icon name="trending-down" size="xs" />
                            <span>▼ {below}</span>
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground tabular-nums">
                        {new Date(e.startedAt).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  )
}

// ── Experiment ──────────────────────────────────────────────────────────────

export interface ExperimentDetailProps {
  experiment: DatasetExperimentData
  /** Matching baseline experiment, when available, to show each criterion's change from baseline. */
  baseline?: DatasetExperimentData | null
  /** The dataset's other completed experiments, to compare with. */
  compareOptions?: Array<{ id: string; name: string }>
  onCompare?: (otherExperimentId: string) => void
  /** Opens a row's replay session (its transcript and grades) for the repetition shown. */
  onOpenSession?: (sessionId: string) => void
  className?: string
}

/**
 * One experiment: criteria as rows (Agent · Category · Criterion · Pass rate ·
 * Change from baseline), sortable and grouped by agent, followed by the
 * per-example results table with expandable verdict reasons.
 */
export function ExperimentDetail({
  experiment,
  baseline = null,
  compareOptions = [],
  onCompare,
  onOpenSession,
  className,
}: ExperimentDetailProps) {
  const [repetition, setRepetition] = React.useState(0)
  const [other, setOther] = React.useState<string>("")
  const [selectedCriterionKey, setSelectedCriterionKey] = React.useState<string | null>(null)
  const [expandedExamples, setExpandedExamples] = React.useState<Set<string>>(() => new Set())
  const [prevExperimentId, setPrevExperimentId] = React.useState(experiment.id)

  if (experiment.id !== prevExperimentId) {
    setPrevExperimentId(experiment.id)
    setRepetition(0)
    setSelectedCriterionKey(null)
    setExpandedExamples(new Set())
  }

  const criteria = React.useMemo(() => criteriaOf(experiment), [experiment])
  const effectiveBaseline = experiment.kind === "baseline" ? null : baseline
  const overall = React.useMemo(() => experimentPassRate(experiment), [experiment])

  const criterionEntries = React.useMemo<CriterionRowEntry[]>(
    () =>
      criteria.map((criterion) => {
        const primary = criterionStats(experiment, criterion.key)
        const base = effectiveBaseline ? criterionStats(effectiveBaseline, criterion.key) : null
        const delta = base ? deltaSummary(base.rate, primary.rate).delta : null
        return { criterion, primary, secondary: base, delta }
      }),
    [criteria, experiment, effectiveBaseline],
  )

  const selectedCriterion = criteria.find((c) => c.key === selectedCriterionKey) ?? null
  const displayedCriteria = selectedCriterion ? [selectedCriterion] : criteria

  const toggleExample = (exampleId: string) => {
    setExpandedExamples((prev) => {
      const next = new Set(prev)
      if (next.has(exampleId)) next.delete(exampleId)
      else next.add(exampleId)
      return next
    })
  }

  const allExpanded = experiment.rows.length > 0 && experiment.rows.every((r) => expandedExamples.has(r.exampleId))
  const toggleAllExamples = () => {
    setExpandedExamples(allExpanded ? new Set() : new Set(experiment.rows.map((r) => r.exampleId)))
  }

  return (
    <div className={cn("grid gap-6", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">{experiment.name}</h2>
            <Badge variant="outline">{KIND_TEXT[experiment.kind]}</Badge>
            {overall.applicable > 0 && (
              <Badge variant="secondary" className="font-mono text-xs">
                {pctFractionText(overall)}
              </Badge>
            )}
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

      <CriteriaBreakdownTable
        title="Criteria"
        entries={criterionEntries}
        mode="detail"
        selectedCriterionKey={selectedCriterionKey}
        onSelectCriterion={(key) => setSelectedCriterionKey((cur) => (cur === key ? null : key))}
      />

      <section className="grid gap-2" aria-label="Examples">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-medium">Examples</h3>
            <span className="text-xs text-muted-foreground">
              {experiment.rows.length} example{experiment.rows.length === 1 ? "" : "s"}
            </span>
            {selectedCriterion && (
              <Badge variant="secondary" className="gap-1.5 text-xs font-normal">
                <span>
                  Verdicts filtered: {agentLabel(selectedCriterion.agent)} · {selectedCriterion.name}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCriterionKey(null)}
                  className="rounded hover:text-foreground"
                  aria-label="Clear criterion filter"
                >
                  ×
                </button>
              </Badge>
            )}
          </div>
          {experiment.rows.length > 0 && criteria.length > 0 && (
            <Button variant="outline" size="sm" className="h-8 text-xs" onClick={toggleAllExamples}>
              {allExpanded ? "Collapse verdicts" : "Expand all verdicts"}
            </Button>
          )}
        </div>

        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader className="bg-muted/60">
              <TableRow>
                <TableHead className="w-10" />
                <TableHead className="w-12">#</TableHead>
                <TableHead className="min-w-[200px]">Prompt</TableHead>
                <TableHead className="min-w-[200px]">Expected output</TableHead>
                <TableHead className="min-w-[220px]">Output</TableHead>
                <TableHead className="w-[180px]">Verdicts</TableHead>
                {onOpenSession && <TableHead className="w-[100px]">Session</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {experiment.rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={onOpenSession ? 7 : 6} className="h-24 text-center text-sm text-muted-foreground">
                    No results yet.
                  </TableCell>
                </TableRow>
              ) : (
                experiment.rows.map((r, i) => {
                  const expanded = expandedExamples.has(r.exampleId)
                  const session = r.sessions?.[repetition] ?? null
                  const repVerdicts = displayedCriteria.map((c) => ({
                    criterion: c,
                    score: r.scores[c.key]?.[repetition] ?? null,
                    reasoning: r.reasonings?.[c.key]?.[repetition] ?? null,
                  }))
                  const applicable = repVerdicts.filter((v) => v.score !== null)
                  const passed = applicable.filter((v) => v.score === 1).length
                  const failed = applicable.filter((v) => v.score === 0).length
                  return (
                    <React.Fragment key={r.exampleId}>
                      <TableRow
                        onClick={() => criteria.length > 0 && toggleExample(r.exampleId)}
                        className={criteria.length > 0 ? "cursor-pointer" : undefined}
                      >
                        <TableCell className="align-top">
                          {criteria.length > 0 && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              aria-expanded={expanded}
                              aria-label={`${expanded ? "Collapse" : "Expand"} verdicts for example ${i + 1}`}
                              onClick={(ev) => {
                                ev.stopPropagation()
                                toggleExample(r.exampleId)
                              }}
                            >
                              <Icon name={expanded ? "chevron-down" : "chevron-right"} size="xs" />
                            </Button>
                          )}
                        </TableCell>
                        <TableCell className="align-top font-mono text-xs text-muted-foreground">{i + 1}</TableCell>
                        <TableCell className="align-top text-xs whitespace-pre-wrap">{r.input}</TableCell>
                        <TableCell className="align-top text-xs whitespace-pre-wrap">{r.reference}</TableCell>
                        <TableCell className="align-top text-xs whitespace-pre-wrap">{r.outputs[repetition] ?? "—"}</TableCell>
                        <TableCell className="align-top">
                          {applicable.length === 0 ? (
                            <span className="text-xs text-muted-foreground">—</span>
                          ) : (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-xs tabular-nums">
                                {passed}/{applicable.length}
                              </span>
                              {failed > 0 && (
                                <Badge variant="outline" className="border-rose-500/40 bg-rose-500/10 text-[11px] font-normal text-rose-700 dark:text-rose-300">
                                  {failed} failed
                                </Badge>
                              )}
                            </div>
                          )}
                        </TableCell>
                        {onOpenSession && (
                          <TableCell className="align-top">
                            {session ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 gap-1 px-2 text-xs"
                                onClick={(ev) => {
                                  ev.stopPropagation()
                                  onOpenSession(session)
                                }}
                              >
                                <span>Open</span>
                                <Icon name="external-link" size="xs" />
                              </Button>
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </TableCell>
                        )}
                      </TableRow>
                      {expanded && repVerdicts.length > 0 && (
                        <TableRow className="bg-muted/25 hover:bg-muted/25">
                          <TableCell colSpan={onOpenSession ? 7 : 6} className="p-3">
                            <div className="grid gap-2">
                              {repVerdicts.map(({ criterion: c, score, reasoning }) => (
                                <div
                                  key={c.key}
                                  className="grid gap-1 rounded-md border bg-background px-3 py-2 text-xs sm:grid-cols-[140px_120px_200px_68px_1fr] sm:items-start sm:gap-3"
                                >
                                  <span className="font-medium text-muted-foreground">{agentLabel(c.agent)}</span>
                                  <span className="text-muted-foreground">{c.category ?? "—"}</span>
                                  <span className="font-medium">
                                    {c.name}
                                    {c.id > 0 && <span className="ml-1 font-mono text-[11px] text-muted-foreground">#{c.id}</span>}
                                  </span>
                                  <div>
                                    <ScoreBadge score={score} />
                                  </div>
                                  <p className="whitespace-pre-wrap text-muted-foreground">
                                    {reasoning?.trim() ? reasoning : score === null ? "Not applicable / ungraded." : "No reasoning recorded."}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </section>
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

/**
 * Two experiments on the same dataset side by side: criteria as rows (baseline
 * rate, improved rate, delta) for acceptance checking at a glance, followed by
 * per-example outputs with expandable per-criterion comparisons and reasons.
 */
export function ExperimentCompare({ a, b, onApprove, approveBlockedReason, className }: ExperimentCompareProps) {
  const [confirming, setConfirming] = React.useState(false)
  const [selectedCriterionKey, setSelectedCriterionKey] = React.useState<string | null>(null)
  const [expandedExamples, setExpandedExamples] = React.useState<Set<string>>(() => new Set())

  const criteria = React.useMemo(() => mergeCriteria(a, b), [a, b])
  const byId = React.useMemo(() => new Map(b.rows.map((r) => [r.exampleId, r])), [b.rows])

  const criterionEntries = React.useMemo<CriterionRowEntry[]>(
    () =>
      criteria.map((criterion) => {
        const primary = criterionStats(a, criterion.key)
        const secondary = criterionStats(b, criterion.key)
        const delta = deltaSummary(primary.rate, secondary.rate).delta
        return { criterion, primary, secondary, delta }
      }),
    [criteria, a, b],
  )

  const overallA = React.useMemo(() => experimentPassRate(a), [a])
  const overallB = React.useMemo(() => experimentPassRate(b), [b])
  const regressedCriteria = criterionEntries.filter((e) => e.delta !== null && e.delta < -1e-9).length
  const improvedCriteria = criterionEntries.filter((e) => e.delta !== null && e.delta > 1e-9).length

  let fixed = 0
  let regressed = 0
  for (const ra of a.rows) {
    const rb = byId.get(ra.exampleId)
    for (const c of criteria) {
      const change = changeOf(rowMean(ra, c.key), rowMean(rb, c.key))
      if (change === "Fixed") fixed += 1
      if (change === "Regressed") regressed += 1
    }
  }

  const selectedCriterion = criteria.find((c) => c.key === selectedCriterionKey) ?? null
  const displayedCriteria = selectedCriterion ? [selectedCriterion] : criteria

  const toggleExample = (exampleId: string) => {
    setExpandedExamples((prev) => {
      const next = new Set(prev)
      if (next.has(exampleId)) next.delete(exampleId)
      else next.add(exampleId)
      return next
    })
  }

  return (
    <div className={cn("grid gap-6", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <h2 className="text-lg font-semibold">
            {a.name} vs {b.name}
          </h2>
          <p className="text-sm text-muted-foreground">
            Overall: {pctFractionText(overallA)} → {pctFractionText(overallB)} · {improvedCriteria} criteria improved · {regressedCriteria} criteria regressed · {fixed} example checks fixed · {regressed} regressed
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
      {approveBlockedReason && onApprove && <p className="-mt-4 text-sm text-muted-foreground">{approveBlockedReason}</p>}

      <CriteriaBreakdownTable
        title="Criteria comparison"
        entries={criterionEntries}
        mode="compare"
        selectedCriterionKey={selectedCriterionKey}
        onSelectCriterion={(key) => setSelectedCriterionKey((cur) => (cur === key ? null : key))}
      />

      <section className="grid gap-2" aria-label="Examples">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-medium">Examples</h3>
          <span className="text-xs text-muted-foreground">
            {a.rows.length} example{a.rows.length === 1 ? "" : "s"}
          </span>
          {selectedCriterion && (
            <Badge variant="secondary" className="gap-1.5 text-xs font-normal">
              <span>
                Filtered: {agentLabel(selectedCriterion.agent)} · {selectedCriterion.name}
              </span>
              <button
                type="button"
                onClick={() => setSelectedCriterionKey(null)}
                className="rounded hover:text-foreground"
                aria-label="Clear criterion filter"
              >
                ×
              </button>
            </Badge>
          )}
        </div>

        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader className="bg-muted/60">
              <TableRow>
                <TableHead className="w-10" />
                <TableHead className="w-12">#</TableHead>
                <TableHead className="min-w-[180px]">Prompt</TableHead>
                <TableHead className="min-w-[180px]">Expected output</TableHead>
                <TableHead className="min-w-[200px]">Output A ({a.name})</TableHead>
                <TableHead className="min-w-[200px]">Output B ({b.name})</TableHead>
                <TableHead className="w-[170px]">Change</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {a.rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-sm text-muted-foreground">
                    No examples to compare.
                  </TableCell>
                </TableRow>
              ) : (
                a.rows.map((ra, i) => {
                  const rb = byId.get(ra.exampleId)
                  const expanded = expandedExamples.has(ra.exampleId)
                  let rowFixed = 0
                  let rowRegressed = 0
                  const comparisons = displayedCriteria.map((c) => {
                    const ma = rowMean(ra, c.key)
                    const mb = rowMean(rb, c.key)
                    const change = changeOf(ma, mb)
                    if (change === "Fixed") rowFixed += 1
                    if (change === "Regressed") rowRegressed += 1
                    return {
                      criterion: c,
                      ma,
                      mb,
                      change,
                      scoreA: ra.scores[c.key]?.[0] ?? null,
                      scoreB: rb?.scores[c.key]?.[0] ?? null,
                      reasoningA: ra.reasonings?.[c.key]?.[0] ?? null,
                      reasoningB: rb?.reasonings?.[c.key]?.[0] ?? null,
                    }
                  })
                  return (
                    <React.Fragment key={ra.exampleId}>
                      <TableRow
                        onClick={() => criteria.length > 0 && toggleExample(ra.exampleId)}
                        className={criteria.length > 0 ? "cursor-pointer" : undefined}
                      >
                        <TableCell className="align-top">
                          {criteria.length > 0 && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              aria-expanded={expanded}
                              aria-label={`${expanded ? "Collapse" : "Expand"} comparison for example ${i + 1}`}
                              onClick={(ev) => {
                                ev.stopPropagation()
                                toggleExample(ra.exampleId)
                              }}
                            >
                              <Icon name={expanded ? "chevron-down" : "chevron-right"} size="xs" />
                            </Button>
                          )}
                        </TableCell>
                        <TableCell className="align-top font-mono text-xs text-muted-foreground">{i + 1}</TableCell>
                        <TableCell className="align-top text-xs whitespace-pre-wrap">{ra.input}</TableCell>
                        <TableCell className="align-top text-xs whitespace-pre-wrap">{ra.reference}</TableCell>
                        <TableCell className="align-top text-xs whitespace-pre-wrap">{ra.outputs[0] ?? "—"}</TableCell>
                        <TableCell className="align-top text-xs whitespace-pre-wrap">{rb?.outputs[0] ?? "—"}</TableCell>
                        <TableCell className="align-top">
                          <div className="flex flex-wrap items-center gap-1.5 text-xs">
                            {rowFixed > 0 && (
                              <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                                {rowFixed} fixed
                              </Badge>
                            )}
                            {rowRegressed > 0 && (
                              <Badge variant="outline" className="border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300">
                                ▼ {rowRegressed} regressed
                              </Badge>
                            )}
                            {rowFixed === 0 && rowRegressed === 0 && (
                              <span className="text-muted-foreground">Same</span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                      {expanded && comparisons.length > 0 && (
                        <TableRow className="bg-muted/25 hover:bg-muted/25">
                          <TableCell colSpan={7} className="p-3">
                            <div className="grid gap-2">
                              {comparisons.map(({ criterion: c, ma, mb, change, scoreA, scoreB, reasoningA, reasoningB }) => (
                                <div
                                  key={c.key}
                                  className="grid gap-2 rounded-md border bg-background px-3 py-2 text-xs lg:grid-cols-[130px_110px_180px_1fr_1fr_90px] lg:items-start lg:gap-3"
                                >
                                  <span className="font-medium text-muted-foreground">{agentLabel(c.agent)}</span>
                                  <span className="text-muted-foreground">{c.category ?? "—"}</span>
                                  <span className="font-medium">
                                    {c.name}
                                    {c.id > 0 && <span className="ml-1 font-mono text-[11px] text-muted-foreground">#{c.id}</span>}
                                  </span>
                                  <div className="grid gap-1">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-[11px] text-muted-foreground">A:</span>
                                      <span className="font-mono">{ma === null ? scoreText(scoreA) : ma.toFixed(2)}</span>
                                    </div>
                                    {reasoningA && <p className="whitespace-pre-wrap text-muted-foreground">{reasoningA}</p>}
                                  </div>
                                  <div className="grid gap-1">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-[11px] text-muted-foreground">B:</span>
                                      <span className="font-mono">{mb === null ? scoreText(scoreB) : mb.toFixed(2)}</span>
                                    </div>
                                    {reasoningB && <p className="whitespace-pre-wrap text-muted-foreground">{reasoningB}</p>}
                                  </div>
                                  <div className="font-medium">
                                    {change === "Fixed" ? (
                                      <span className="text-emerald-700 dark:text-emerald-400">Fixed</span>
                                    ) : change === "Regressed" ? (
                                      <span className="text-rose-600 dark:text-rose-400">▼ Regressed</span>
                                    ) : (
                                      <span className="text-muted-foreground">{change}</span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </section>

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
