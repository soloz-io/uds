import * as React from "react"
import { Badge } from "@/components/primitives/Badge"
import { Button } from "@/components/primitives/Button"
import { Icon } from "@/components/primitives/Icon"
import { EnhancedDataTable, type DashboardRow } from "@/components/composites/DataTable"
import { DYNAMIC_TABLE_SCHEMA_VERSION, dynamicTableSchema } from "ui-schema-contracts"
import { ConfirmDialog } from "@/components/composites/ConfirmDialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/primitives/DropdownMenu"
import { CandidateReview } from "@/components/composites/CandidateReview"
import { cn } from "@/lib/utils"
import type { EvalExperiment, EvalImprovementPanelProps, EvalImprovementTarget, EvalProposedChange, PackEndingAction } from "./interfaces"

const TARGET_LABEL: Record<string, string> = { judge: "Judge", builder: "Builder" }

const DECISION_TEXT = { pending: "Awaiting your decision" }

const sameGroup = (a: number[], b: number[]) => a.length === b.length && a.every((n) => b.includes(n))

/**
 * The pack's next experiment: its number, the approved group it would run on,
 * and whether that group is new. An experiment starts only on an approved
 * group no earlier experiment of the pack ran on.
 */
export function nextExperiment(target: EvalImprovementTarget): { number: number; changes: number[]; unique: boolean } {
  const changes = target.changes.filter((c) => c.decision === "approved").map((c) => c.number).sort((a, b) => a - b)
  return {
    number: target.experiments.length + 1,
    changes,
    // A failed experiment doesn't count as run: its group can be started again.
    unique: !target.finished && changes.length > 0 && !target.experiments.some((e) => !e.failed && !e.cancelled && !e.stale && sameGroup(e.changes, changes)),
  }
}

function ProposalItem({
  change,
  open,
  onToggle,
  onApprove,
  onReject,
}: {
  change: EvalProposedChange
  open: boolean
  onToggle: () => void
  onApprove?: () => void
  onReject?: () => void
}) {
  return (
    <div className={cn("rounded-lg border", change.decision === "rejected" && "opacity-70")}>
      <div className="flex items-center gap-3 px-3 py-2">
        <button type="button" className="flex min-w-0 flex-1 items-center gap-2 text-left" onClick={onToggle} aria-expanded={open}>
          <Icon name={open ? "chevron-down" : "chevron-right"} className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="truncate text-sm">
            #{change.number} {change.title}
          </span>
          <Badge variant="outline" className="shrink-0 text-[10px]">
            {change.kind}
          </Badge>
        </button>
        {change.decision === "pending" && <span className="shrink-0 text-xs text-muted-foreground">{DECISION_TEXT.pending}</span>}
        {(change.decision === "submitted" || change.decision === "not_pursued") ? (
          <span className="shrink-0 text-xs text-muted-foreground" title={change.decisionReason ?? undefined}>
            {change.decision === "submitted" ? "Submitted" : change.decisionReason ?? "Not pursued"}
          </span>
        ) : (
        <div className="flex shrink-0 gap-1">
            {onApprove && (
              <Button size="sm" variant={change.decision === "approved" ? "default" : "outline"} className="h-7 text-xs" onClick={onApprove} aria-pressed={change.decision === "approved"} disabled={change.decision === "approved"}>
                Approve
              </Button>
            )}
            {onReject && (
              <Button size="sm" variant={change.decision === "rejected" ? "secondary" : "outline"} className="h-7 text-xs" onClick={onReject} aria-pressed={change.decision === "rejected"} disabled={change.decision === "rejected"}>
                Reject
              </Button>
            )}
        </div>
        )}
      </div>
      {open && (
        <div className="border-t p-3 text-xs">
          <CandidateReview
            pack={change.location}
            agent={`#${change.number} ${change.title}`}
            status={change.decision === "approved" ? "accepted" : change.decision === "rejected" ? "rejected" : "draft"}
            requirements={change.location}
            rationale={change.diagnosis}
            diff={change.diff}
          />
        </div>
      )}
    </div>
  )
}

const OUTCOME_TEXT: Record<string, string> = { improved: "Improved", unchanged: "Unchanged", degraded: "Degraded" }

/** Why Use is unavailable for an experiment, or null when it can be used (ADR-063 §7). */
export function getBlockedReason(target: EvalImprovementTarget, e: EvalExperiment): string | null {
  if (target.finished) return "The pack is finished"
  if (candidateOf(target) === e.id) return "It is already the pull request's candidate"
  if (e.status === "running") return "It is running"
  if (e.failed) return "It failed"
  if (e.outcome !== "improved") return "It didn't score higher than main"
  if (e.stale) return "main changed since it ran: run its group again"
  if (target.experiments.some((x) => x.status === "running")) return "An experiment is running in this pack"
  return null
}

/** The experiment whose tested files the pull request's head is: the candidate. */
export function candidateOf(t: EvalImprovementTarget): string | null {
  return t.prHead ? t.prHead.experimentId : (t.head ?? null)
}

/** The pack's available endings (ADR-063 §7), each with why it can't be taken now, if so. */
export function packEndings(t: EvalImprovementTarget): { action: PackEndingAction; label: string; variant: "primary" | "secondary"; disabledReason: string | null }[] {
  if (t.finished) return []
  const running = t.experiments.some((e) => e.status === "running") ? "An experiment is running" : null
  if (t.prState === "ready" && t.headStatus !== "validated") {
    return [{ action: "return-to-draft", label: "Return to draft", variant: "primary", disabledReason: null }]
  }
  if (t.pullRequest && t.headStatus === "validated") {
    return [
      { action: "submit-for-review", label: "Submit for review", variant: "primary", disabledReason: running },
      { action: "close-draft", label: "Close draft without submitting", variant: "secondary", disabledReason: running },
    ]
  }
  const improvedAvailable = t.experiments.some((e) => e.status === "done" && !e.failed && !e.cancelled && e.outcome === "improved" && !e.stale)
  if (improvedAvailable) return []
  return [{ action: "finish-without-improvement", label: "Finish without improvement", variant: "secondary", disabledReason: running }]
}

const FINISHED_TEXT: Record<string, string> = {
  submitted: "submitted",
  submitted_on_github: "submitted on GitHub",
  closed_draft: "draft closed",
  no_improvement: "finished without improvement",
  closed_on_github: "PR closed on GitHub",
  merged_unvalidated: "merged without a validated candidate",
}

/** The pack's status in a few words, for its chip. */
export function packStatus(t: EvalImprovementTarget): string {
  const pr = t.pullRequest ? `PR #${t.pullRequest.number}` : null
  if (t.finished) {
    if (t.prState === "merged") return `${pr ?? "PR"} merged`
    if (t.prState === "closed" && (t.finished.kind === "submitted" || t.finished.kind === "submitted_on_github")) return `${pr ?? "PR"} closed`
    if (t.finished.kind === "submitted" || t.finished.kind === "submitted_on_github") return `${pr ?? "PR"} ready`
    return FINISHED_TEXT[t.finished.kind ?? ""] ?? "finished"
  }
  if (t.experiments.some((e) => e.status === "running")) return "experiment running"
  const pending = t.changes.filter((c) => c.decision === "pending").length
  if (pending) return `${pending} to decide`
  if (t.prState === "ready") return `${pr} ready, not validated`
  if (pr && t.headStatus === "validated") return `${pr} draft · improved`
  if (pr) return `${pr} draft`
  return "improving"
}

const tableSchema = (columns: Array<Record<string, unknown>>, emptyMessage: string) =>
  dynamicTableSchema.parse({ schemaVersion: DYNAMIC_TABLE_SCHEMA_VERSION, rowKey: "id", enableRowSelection: false, enablePagination: true, emptyMessage, columns })

/** The packs with proposals: one row each, opening its details. */
const PACKS_TABLE = tableSchema(
  [
    { key: "pack", label: "Pack" },
    { key: "status", label: "Status" },
    { key: "proposals", label: "Proposals", width: 160 },
    { key: "experiments", label: "Experiments", width: 120 },
    { key: "pullRequest", label: "Pull request", renderType: "custom", width: 140 },
  ],
  "The improver hasn't proposed any change yet.",
)

/** A pack's experiments, each a candidate build. */
const EXPERIMENTS_TABLE = tableSchema(
  [
    { key: "number", label: "#", width: 60 },
    { key: "changes", label: "Changes", renderType: "custom" },
    { key: "main", label: "main", width: 90 },
    { key: "pullRequest", label: "Pull request", width: 110 },
    { key: "outcome", label: "Outcome", width: 120 },
    { key: "status", label: "Status", renderType: "status" },
    { key: "candidate", label: "Candidate", renderType: "custom", width: 180 },
  ],
  "No experiment yet.",
)

const score = (s?: { passed: number; total: number } | null) => (s ? `${s.passed}/${s.total}` : "—")

/** What using an experiment does, and what follows, in plain steps (the confirmation's list). */
function getUseConsequences(target: EvalImprovementTarget, e: EvalExperiment): string[] {
  const pr = target.pullRequest ? `PR #${target.pullRequest.number}` : "The pull request"
  const current = target.experiments.find((x) => x.id === candidateOf(target))
  const group = (n: number[]) => n.map((x) => `#${x}`).join(", ")
  const dropped = (current?.changes ?? []).filter((n) => !e.changes.includes(n))
  const approved = target.changes.filter((c) => e.changes.includes(c.number)).map((c) => c.number)
  const rejected = target.changes.filter((c) => !e.changes.includes(c.number)).map((c) => c.number)
  return [
    `${pr} gets a new commit whose files are exactly experiment ${e.number}'s tested files: ${e.changes.length > 1 ? "changes" : "change"} ${group(e.changes)}.`,
    current
      ? `It replaces the candidate the pull request holds now (experiment ${current.number}: ${group(current.changes)}).${dropped.length ? ` ${dropped.length > 1 ? "Changes" : "Change"} ${group(dropped)} ${dropped.length > 1 ? "are" : "is"} removed from the pull request.` : ""}`
      : "It replaces whatever the pull request holds now.",
    `Proposal decisions are reset to match: ${group(approved)} approved${rejected.length ? `, ${group(rejected)} rejected` : ""}.`,
    `Nothing is built or run: experiment ${e.number}'s result is reused (main ${e.score ? `${e.score.main.passed}/${e.score.main.total}` : "—"} → pull request ${e.score ? `${e.score.pullRequest.passed}/${e.score.pullRequest.total}` : "—"}).`,
    "Next: Submit for review, beside the pack, marks the pull request ready for your team to review and merge on GitHub, and finishes the pack; or keep iterating with other proposals.",
  ]
}

/** One pack's experiments, newest first: each is a candidate build; the pull request's head is linked on the candidate's row, with its actions. */
function ExperimentsTable({
  target,
  selectedExperimentId,
  onSelect,
  onUse,
}: {
  target: EvalImprovementTarget
  selectedExperimentId?: string | null
  onSelect?: (experimentId: string) => void
  onUse?: (experimentId: string) => void
}) {
  const [useOf, setUseOf] = React.useState<EvalExperiment | null>(null)
  const candidate = candidateOf(target)
  const state = target.finished
    ? target.finished.kind === "closed_draft"
      ? "Closed draft"
      : target.finished.kind === "submitted" || target.finished.kind === "submitted_on_github"
        ? "Submitted"
        : "Finished"
    : target.prState === "ready"
      ? "Ready"
      : "Draft"
  if (!target.experiments.length) return null
  const group = (n: number[]) => n.map((x) => `#${x}`).join(", ")
  const rows: DashboardRow[] = [...target.experiments].reverse().map((e) => {
    const running = e.steps.find((st) => st.status === "running")
    const done = e.status === "done" && !e.failed && !e.cancelled
    const isCandidate = candidate === e.id
    const changes = `${e.changes.length} change${e.changes.length === 1 ? "" : "s"} (${group(e.changes)})`
    const head = target.prHead ? target.prHead.commit.slice(0, 7) : target.pullRequest ? `PR #${target.pullRequest.number}` : ""
    return {
      id: e.id,
      number: e.number,
      changes: { label: changes, href: e.changesUrl ?? "" },
      main: done ? score(e.score?.main) : "—",
      pullRequest: done ? score(e.score?.pullRequest) : "—",
      outcome: done && e.outcome ? OUTCOME_TEXT[e.outcome] : "—",
      status:
        e.status === "running"
          ? `Running${running ? ` · ${running.label}${running.detail ? ` (${running.detail})` : ""}` : ""}`
          : e.cancelled
            ? e.error ?? "Cancelled"
            : e.failed
              ? `Failed${e.error ? ` · ${e.error}` : ""}`
              : "Done",
      candidate: isCandidate ? { label: `${head} · ${state}`, href: target.prHead?.url ?? target.pullRequest?.url ?? "" } : { label: "—", href: "" },
      // For the Select action: shown on improved experiments, disabled with the reason where it can't apply.
      selectable: Boolean(onUse && !target.finished && done && e.outcome === "improved"),
      blocked: getBlockedReason(target, e),
    }
  })
  return (
    <div className="grid gap-2">
      <div className="text-sm font-medium">Experiments</div>
      <EnhancedDataTable
        data={rows}
        tableSchema={EXPERIMENTS_TABLE}
        rowActions={[
          {
            key: "select",
            label: "Select",
            showLabel: true,
            isVisible: (row) => row.selectable === true,
            disabledReason: (row) => (typeof row.blocked === "string" ? row.blocked : null),
          },
        ]}
        handlers={{
          onRowClick: (row) => onSelect?.(String(row.id)),
          onRowAction: (action, row) => {
            const e = target.experiments.find((x) => x.id === row.id)
            if (action === "select" && e) setUseOf(e)
          },
        }}
      />
      {useOf && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setUseOf(null)}
          title={`Use experiment ${useOf.number}?`}
          description={
            <ul className="list-disc space-y-1 pl-5 text-left">
              {getUseConsequences(target, useOf).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          }
          confirmLabel={`Use experiment ${useOf.number}`}
          onConfirm={() => {
            onUse?.(useOf.id)
            setUseOf(null)
          }}
        />
      )}
    </div>
  )
}

/**
 * The Improvement view (ADR-063 §7, §8): one chip per target pack, as the
 * Outputs view has one per agent. A pack shows every proposal to approve or
 * reject, its pull request, and its experiments table. "Start experiment N" brings the pull request
 * in line with the approved group and runs all the pack's golden evals on its
 * head (the pack as it would be once merged) against main; it is enabled only
 * for an approved group no earlier experiment ran on.
 */
export function EvalImprovementPanel({
  targets,
  gitConnected,
  selectedTargetId,
  onSelectTarget,
  onApproveChange,
  onRejectChange,
  onTestApproved,
  onOpenPullRequest,
  selectedExperimentId,
  onSelectExperiment,
  onUseExperiment,
  onPackAction,
  className,
}: EvalImprovementPanelProps) {
  const [ownTargetId, setOwnTargetId] = React.useState<string | null>(null)
  const [openChangeId, setOpenChangeId] = React.useState<string | null>(null)
  // No pack open: the table of packs; a row opens that pack's details.
  const targetId = selectedTargetId !== undefined ? selectedTargetId : ownTargetId
  const target = targets.find((t) => t.id === targetId) ?? null
  if (!targets.length) return <div className="p-4 text-sm text-muted-foreground">The improver hasn&apos;t proposed any change yet.</div>
  if (!target) {
    return (
      <div className={cn("grid gap-2", className)}>
        <div className="text-sm font-medium">Proposals</div>
        <EnhancedDataTable
          data={targets.map((t) => {
            const waiting = t.changes.filter((c) => c.decision === "pending").length
            return {
              id: t.id,
              pack: `${TARGET_LABEL[t.kind]} · ${t.id}`,
              status: packStatus(t),
              proposals: `${t.changes.length}${waiting ? ` (${waiting} to decide)` : ""}`,
              experiments: String(t.experiments.length),
              pullRequest: t.pullRequest ? { label: `PR #${t.pullRequest.number}`, href: t.pullRequest.url } : { label: "—", href: "" },
            }
          })}
          tableSchema={PACKS_TABLE}
          rowActions={[]}
          handlers={{
            onRowClick: (row) => {
              setOwnTargetId(String(row.id))
              onSelectTarget?.(String(row.id))
            },
          }}
        />
      </div>
    )
  }

  const next = nextExperiment(target)
  const running = target.experiments.some((e) => e.status === "running")
  const pending = target.changes.filter((c) => c.decision === "pending").length

  return (
    <div className={cn("grid gap-4", className)}>
      <div className="flex flex-wrap items-center gap-2" aria-label="Target pack">
        {onPackAction && !target.finished && (() => {
          const endings = packEndings(target)
          const submit = endings.find((e) => e.action === "submit-for-review")
          const close = endings.find((e) => e.action === "close-draft") ?? endings.find((e) => e.action === "finish-without-improvement")
          const back = endings.find((e) => e.action === "return-to-draft")
          return (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="outline" className="h-9 text-xs">
                    Candidate
                    <Icon name="chevron-down" className="ml-1 h-3 w-3 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem
                    disabled={!submit || Boolean(submit.disabledReason)}
                    title={!submit ? "The pull request holds no validated improved candidate" : submit.disabledReason ?? undefined}
                    onClick={() => submit && onPackAction(target.id, submit.action)}
                  >
                    Submit candidate
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!close || Boolean(close.disabledReason)}
                    title={!close ? "Available once no improved candidate remains, or to close the draft holding one" : close.disabledReason ?? undefined}
                    onClick={() => close && onPackAction(target.id, close.action)}
                  >
                    Close proposal without candidate
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              {back && (
                <Button size="sm" className="h-7 text-xs" onClick={() => onPackAction(target.id, back.action)}>
                  {back.label}
                </Button>
              )}
            </>
          )
        })()}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">
          {target.finished
            ? `Finished: ${packStatus(target)}. Read-only; run a new evaluation to improve it again.`
            : `${target.changes.length} proposal${target.changes.length === 1 ? "" : "s"}${pending > 0 ? `, ${pending} awaiting your decision` : ""}`}
          {target.prWarning && <span className="ml-2 text-amber-500">⚠ {target.prWarning}</span>}
        </span>
        <div className="ml-auto flex gap-2">
          {target.pullRequest && onOpenPullRequest && (
            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => onOpenPullRequest(target.pullRequest!.url)}>
              <Icon name="external-link" className="mr-1 h-3 w-3" />
              Pull request #{target.pullRequest.number}
            </Button>
          )}
          {onTestApproved && !target.finished && (
            <Button
              size="sm"
              className="h-7 text-xs"
              disabled={!gitConnected || running || !next.unique}
              title={
                !gitConnected
                  ? "Connect GitHub to start an experiment"
                  : running
                    ? "An experiment is running"
                    : next.changes.length === 0
                      ? "Approve a proposal to start an experiment"
                      : !next.unique
                        ? "An experiment already ran on this approved group"
                        : `Runs all golden evals on the pull request with ${next.changes.length} change${next.changes.length === 1 ? "" : "s"}`
              }
              onClick={() => onTestApproved(target.id)}
            >
              Start experiment {next.number}
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-2">
        <div className="text-sm font-medium">Proposals</div>
        {target.changes.map((c) => (
          <ProposalItem
            key={c.id}
            change={c}
            open={openChangeId === c.id}
            onToggle={() => setOpenChangeId(openChangeId === c.id ? null : c.id)}
            onApprove={onApproveChange && !target.finished ? () => c.decision !== "approved" && onApproveChange(c.id) : undefined}
            onReject={onRejectChange && !target.finished ? () => c.decision !== "rejected" && onRejectChange(c.id) : undefined}
          />
        ))}
      </div>

      <ExperimentsTable
        target={target}
        selectedExperimentId={selectedExperimentId}
        onSelect={onSelectExperiment ? (id) => onSelectExperiment(target.id, id) : undefined}
        onUse={onUseExperiment ? (id) => onUseExperiment(target.id, id) : undefined}
      />
    </div>
  )
}
