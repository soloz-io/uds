import * as React from "react"
import { InboxPanel } from "@/components/blocks/InboxPanel"
import { SectionLayout } from "@/components/blocks/SectionLayout"
import { DashboardChart } from "@/components/composites/DashboardChart"
import { EvalSessionDetailsPanel, EvalTriggerButton } from "@/components/blocks/EvalSessionDetailsPanel"
import { TurnTimeline } from "@/components/blocks/TurnTimeline"
import { ComparisonReport } from "@/components/blocks/ComparisonReport"
import { CandidateReview } from "@/components/composites/CandidateReview"
import { EnhancedDataTable } from "@/components/composites/DataTable"
import { AttentionList, type AttentionItem, type AttentionProgress } from "@/components/composites/AttentionList"
import { ConfirmDialog } from "@/components/composites/ConfirmDialog"
import { AppBreadcrumb } from "@/components/composites/AppBreadcrumb"
import { EvalImprovementPanel, candidateOf, nextExperiment, packEndings, getBlockedReason, type PackEndingAction } from "@/components/blocks/EvalImprovementPanel"
import { TaskQueue } from "@/components/composites/TaskQueue"
import { AnnotationQueueDialog } from "@/components/composites/AnnotationQueueDialog"
import { StageTrack, type StageTrackStage } from "@/components/composites/StageTrack"
import { DYNAMIC_TABLE_SCHEMA_VERSION, dynamicTableSchema } from "ui-schema-contracts"
import type { DashboardRow } from "@/components/composites/DataTable"
import { IconButton } from "@/components/composites/IconButton"
import type { FileDownloadResult } from "@/components/composites/FileTreeExplorer"
import { cn } from "@/lib/utils"
import type {
  EvalDashboardFeatureInboxState,
  EvalDashboardFeatureData,
  EvalDashboardFeatureActionHandlers,
  EvalOfflineProgress,
} from "./useEvalDashboardFeature.d"


const tableSchema = (columns: Array<Record<string, unknown>>, emptyMessage: string) =>
  dynamicTableSchema.parse({
    schemaVersion: DYNAMIC_TABLE_SCHEMA_VERSION,
    rowKey: "id",
    enableRowSelection: false,
    enablePagination: true,
    emptyMessage,
    columns,
  })

const FEEDBACK_TABLE = tableSchema(
  [
    { key: "rating", label: "Rating", renderType: "badge", width: 110 },
    { key: "details", label: "What they said" },
    { key: "reply", label: "On the reply" },
    { key: "agent", label: "Agent", width: 160 },
    { key: "turn", label: "Turn", width: 110 },
    { key: "at", label: "When", renderType: "datetime", width: 180 },
  ],
  "No feedback on this session's replies.",
)
// One reward per graded turn, as Harbor's rollouts table shows one per rollout (rollout-columns.tsx).
const REWARDS_TABLE = tableSchema(
  [
    { key: "turn", label: "Turn", width: 110 },
    { key: "agent", label: "Agent", width: 180 },
    { key: "model", label: "Model", width: 150 },
    { key: "reward", label: "Reward", width: 100, align: "right" },
    { key: "definition", label: "Reward definition", width: 170 },
    { key: "breakdown", label: "Breakdown" },
    { key: "at", label: "Graded", renderType: "datetime", width: 180 },
  ],
  "No graded turn has a reward yet.",
)

/** Views the feature composes itself; the others are EvalSessionDetailsPanel's. */
const OWN_VIEWS = new Set(["turns", "feedback", "rewards", "improvement", "offline"])

const TARGET_LABEL: Record<string, string> = { judge: "Judge", builder: "Builder" }

type ImprovementData = NonNullable<EvalDashboardFeatureData["improvement"]>
type PackTarget = ImprovementData["targets"][number]

/** A pack is resolved once it finished and its pull request, if any, was merged or closed (ADR-063 §7). */
const packResolved = (t: PackTarget) => Boolean(t.finished) && (!t.pullRequest || t.prState === "merged" || t.prState === "closed")

/**
 * The evaluation's milestones (ADR-063 §7): completion with counts, not one
 * current stage. Improve and Pull requests can be in progress together.
 */
function milestonesOf(improvement: ImprovementData | null | undefined): StageTrackStage[] {
  const stage = improvement?.stage ?? null
  const targets = improvement?.targets ?? []
  const running = targets.some((t) => t.experiments.some((e) => e.status === "running"))
  const grading: StageTrackStage = { id: "grading", label: "Grading", status: !stage ? "upcoming" : stage === "grading" ? "active" : "completed" }
  const review: StageTrackStage = { id: "review", label: "Review", status: !stage || stage === "grading" ? "upcoming" : stage === "review" ? "waiting" : "completed" }
  let improve: StageTrackStage = { id: "improve", label: "Improve", status: "upcoming" }
  let prs: StageTrackStage = { id: "prs", label: "Pull requests", status: "upcoming" }
  if (stage === "proposing") improve = { ...improve, status: "active", detail: "proposing" }
  else if (stage === "nothing-to-improve") {
    improve = { ...improve, status: "completed", detail: "nothing to improve" }
    prs = { ...prs, status: "completed", detail: "none" }
  } else if (stage && stage !== "grading" && stage !== "review" && targets.length) {
    const finished = targets.filter((t) => t.finished).length
    improve = {
      ...improve,
      status: finished === targets.length ? "completed" : running ? "active" : "waiting",
      detail: `${finished} of ${targets.length} pack${targets.length > 1 ? "s" : ""} finished`,
    }
    const count = (state: string) => targets.filter((t) => t.pullRequest && t.prState === state).length
    const parts = (["ready", "draft", "merged", "closed"] as const).map((st) => (count(st) ? `${count(st)} ${st}` : null)).filter(Boolean)
    const anyPr = targets.some((t) => t.pullRequest)
    prs = targets.every(packResolved)
      ? { ...prs, status: "completed", detail: parts.join(" · ") || "none" }
      : anyPr || finished
        ? { ...prs, status: "waiting", detail: parts.join(" · ") || undefined }
        : prs
  }
  return [grading, review, improve, prs]
}

// ── Offline (a dataset's baseline and improved runs) ──

/** The dataset the Offline workflow is on: the newest one not yet approved, else the newest. */
export const offlineFocus = (offline: EvalOfflineProgress | null | undefined) => {
  const ds = offline?.datasets ?? []
  return [...ds].reverse().find((d) => !d.approved) ?? ds[ds.length - 1] ?? null
}

const runDone = (r: { status: string } | null | undefined) => r?.status === "completed"
const runText = (r: { status: string; done: number; total: number }) => `${r.done} of ${r.total} replays`

/**
 * The Offline workflow's milestones: annotate this session's turns, save them to a
 * dataset, improve the pack for it, run the baseline and the improved build, approve.
 */
function offlineMilestonesOf(offline: EvalOfflineProgress | null | undefined, hasPendingProposals: boolean): StageTrackStage[] {
  const queues = offline?.queues ?? []
  const focus = offlineFocus(offline)
  const total = queues.reduce((a, q) => a + q.total, 0)
  const pending = queues.reduce((a, q) => a + q.pending, 0)
  const notInDataset = queues.reduce((a, q) => a + q.notInDataset, 0)
  const done = [
    total > 0 && pending === 0,
    Boolean(focus) && notInDataset === 0,
    Boolean(focus?.built) && !focus?.building,
    runDone(focus?.baseline),
    runDone(focus?.improved),
    Boolean(focus?.approved),
  ]
  const first = done.findIndex((d) => !d)
  const status = (i: number): StageTrackStage["status"] => (done[i] && (first === -1 || i < first) ? "completed" : i === first ? "active" : "upcoming")
  const detail = [
    total ? `${total - pending} of ${total} labeled` : undefined,
    focus ? focus.name : notInDataset ? `${notInDataset} not in a dataset` : undefined,
    focus?.building ? "building" : !done[2] && hasPendingProposals ? "proposals to decide" : undefined,
    focus?.baseline && !runDone(focus.baseline) ? runText(focus.baseline) : undefined,
    focus?.improved && !runDone(focus.improved) ? runText(focus.improved) : undefined,
    focus?.approved ? "pull request ready" : undefined,
  ]
  return (["Annotate", "Dataset", "Improve", "Baseline", "Improved", "Approve"] as const).map((label, i) => ({
    id: `offline-${label.toLowerCase()}`,
    label,
    status: status(i),
    detail: detail[i],
  }))
}

const EXPERIMENT_OUTCOME_TEXT: Record<string, string> = { improved: "Improved", unchanged: "Unchanged", degraded: "Degraded" }

/** An experiment's score, main against the pull request, e.g. "38/41 → 40/41". */
const scoreText = (e: { score?: { main: { passed: number; total: number }; pullRequest: { passed: number; total: number } } | null }) =>
  e.score ? `${e.score.main.passed}/${e.score.main.total} → ${e.score.pullRequest.passed}/${e.score.pullRequest.total}` : null

export interface EvalDashboardFeatureProps {
  inbox: EvalDashboardFeatureInboxState
  data: EvalDashboardFeatureData | null
  actionHandlers?: EvalDashboardFeatureActionHandlers
  className?: string
  workflowContent?: React.ReactNode
  /** Opens the page's chat with the eval agent (the layout's agent panel); absent, the page offers no asks. */
  onOpenAgent?: () => void
  /** What the person is looking at, for the eval agent: the open view and the selected recommendation. */
  onContextChange?: (context: EvalDashboardViewContext) => void
  /** An experiment to open (its id, as a link to it names it): the Experiments view, its pack and its details. */
  openExperimentId?: string | null
}

export interface EvalDashboardViewContext {
  view: string
  recommendation: { kind: "agent" | "evals"; index: number } | null
  /** The Improvement view's open pack, and the experiment whose details are shown. */
  improvement?: { pack: string | null; experiment: number | null } | null
}

export const EvalDashboardFeature = React.memo<EvalDashboardFeatureProps>(
  ({ inbox, data, actionHandlers, className, workflowContent, onOpenAgent, onContextChange, openExperimentId }) => {
    const [showInbox, setShowInbox] = React.useState(true)
    // Asking opens the chat the question goes to.
    const askHandlers = React.useMemo(
      () =>
        actionHandlers && onOpenAgent
          ? {
              ...actionHandlers,
              onAskAboutVerdict: actionHandlers.onAskAboutVerdict
                ? (row: Record<string, unknown>) => {
                    onOpenAgent()
                    actionHandlers.onAskAboutVerdict?.(row)
                  }
                : undefined,
              onAskAboutTurn: actionHandlers.onAskAboutTurn
                ? (turnId: string) => {
                    onOpenAgent()
                    actionHandlers.onAskAboutTurn?.(turnId)
                  }
                : undefined,
            }
          : { ...actionHandlers, onAskAboutVerdict: undefined, onAskAboutTurn: undefined },
      [actionHandlers, onOpenAgent]
    )
    const [activeTab, setActiveTabState] = React.useState("golden-evals")
    // The workflow the banner guides: the last of Experiments' Online or Offline chosen, kept while other views are open.
    const [workflow, setWorkflow] = React.useState<"online" | "offline">("online")
    const setActiveTab = React.useCallback((tab: string) => {
      setActiveTabState(tab)
      if (tab === "offline") setWorkflow("offline")
      else if (tab === "improvement") setWorkflow("online")
    }, [])
    const [selectedRecommendation, setSelectedRecommendation] = React.useState<{ kind: "agent" | "evals"; id: number } | null>(null)
    const [isDownloading, setIsDownloading] = React.useState(false)
    const downloadRef = React.useRef<HTMLAnchorElement>(null)

    const handleDownloadClick = React.useCallback(async () => {
      if (!actionHandlers?.onDownloadPrompt || isDownloading) return
      setIsDownloading(true)
      try {
        const result: FileDownloadResult | undefined = await actionHandlers.onDownloadPrompt()
        if (!result) return
        const url = URL.createObjectURL(result.blob)
        const anchor = downloadRef.current
        if (anchor) {
          anchor.href = url
          anchor.download = result.filename
          anchor.click()
        }
        URL.revokeObjectURL(url)
      } finally {
        setIsDownloading(false)
      }
    }, [actionHandlers, isDownloading])

    const selectedSession = React.useMemo(() =>
      inbox.items.find(s => s.id === inbox.selectedItemId) || null
      , [inbox.items, inbox.selectedItemId])

    const inboxItems = React.useMemo(() => {
      return inbox.items.map(session => ({
        id: session.id,
        title: session.id,
        // A failed or cancelled latest attempt is said, never shown as a score.
        subtitle:
          session.status === 'failed'
              ? 'Evaluation failed'
              : session.status === 'cancelled'
                ? 'Evaluation cancelled'
                : session.status === 'pending' || session.status === 'running'
                  ? 'Evaluating…'
                  : `Score: ${session.score}/${session.total}`,
        timestamp: new Date(session.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }))
    }, [inbox.items]);


    const sessionDetails = selectedSession ? {
      id: selectedSession.id,
      date: selectedSession.date,
      goldenEvals: (data?.goldenEvals || []) as DashboardRow[],
      recommendations: (data?.recommendations ?? []).map((r, i) => ({ id: i, change: r.change, rationale: r.rationale, changeStatus: r.candidate?.status })),
      evalRecommendations: (data?.evalRecommendations ?? []).map((r, i) => ({ id: i, ...r, candidate: undefined, changeStatus: r.candidate?.status })),
      systemPrompt: data?.systemPrompt,
      outputTranscript: data?.outputTranscript,
      transcriptAgents: data?.transcriptAgents,
      latestEvalRun: data?.latestEvalRun,
      evalRunId: data?.evalRunId
    } : null

    // The change made from the selected recommendation, shown under the recommendations.
    const selectedCandidate =
      (selectedRecommendation?.kind === "agent"
        ? data?.recommendations?.[selectedRecommendation.id]?.candidate
        : selectedRecommendation?.kind === "evals"
          ? data?.evalRecommendations?.[selectedRecommendation.id]?.candidate
          : null) ?? null
    const recommendationDetail = selectedCandidate ? (
      <div className="grid gap-4 border-t border-border pt-4">
        <CandidateReview
          pack={selectedCandidate.pack}
          agent={selectedCandidate.agent}
          status={selectedCandidate.status}
          requirements={selectedCandidate.requirements}
          rationale={selectedCandidate.rationale}
          basePackVersion={selectedCandidate.basePackVersion}
          artifactDigest={selectedCandidate.artifactDigest}
          diff={selectedCandidate.diff}
          decisionReason={selectedCandidate.decisionReason}
          error={selectedCandidate.error}
          onOpenDecision={actionHandlers?.onOpenDecision ? () => actionHandlers.onOpenDecision?.(selectedCandidate.id) : undefined}
        />
        {selectedCandidate.comparison && <ComparisonReport {...selectedCandidate.comparison} />}
      </div>
    ) : null
    // The evaluation's improvement run, above every view (ADR-063 §7): the
    // person's turn as a banner with its one action, and the changes under test
    // as stories, judge and builder side by side.
    const improvement = data?.improvement
    const [selectedTargetId, setSelectedTargetId] = React.useState<string | null>(null)
    const targets = React.useMemo(() => improvement?.targets ?? [], [improvement?.targets])
    // The experiment whose details show under the chart: clicking its point toggles it.
    const [selectedExperimentId, setSelectedExperimentId] = React.useState<string | null>(null)
    // A link to an experiment opens it once its evaluation's improvement holds it (a just-started one arrives with the next read).
    const openedExperimentRef = React.useRef<string | null>(null)
    React.useEffect(() => {
      if (!openExperimentId || openedExperimentRef.current === openExperimentId) return
      const target = targets.find((t) => t.experiments.some((x) => x.id === openExperimentId))
      if (!target) return
      setActiveTab("improvement")
      setSelectedTargetId(target.id)
      setSelectedExperimentId(`${target.id}:${openExperimentId}`)
      openedExperimentRef.current = openExperimentId
    }, [openExperimentId, targets, setActiveTab])
    const selectedExperiment = React.useMemo(() => {
      for (const t of targets) {
        const e = t.experiments.find((x) => `${t.id}:${x.id}` === selectedExperimentId)
        if (e) return { target: t, experiment: e }
      }
      return null
    }, [targets, selectedExperimentId])
    // Offline: the turns selected for an annotation queue, and its dialog.
    const [selectedTurnIds, setSelectedTurnIds] = React.useState<string[]>([])
    const [queueDialogOpen, setQueueDialogOpen] = React.useState(false)
    const toggleTurn = React.useCallback(
      (turnId: string) => setSelectedTurnIds((ids) => (ids.includes(turnId) ? ids.filter((x) => x !== turnId) : [...ids, turnId])),
      [],
    )
    // What the page shows goes with every message to the chat, so "this experiment" means the one open.
    const contextPack = selectedExperiment?.target.id ?? selectedTargetId ?? targets[0]?.id ?? null
    const contextExperiment = selectedExperiment?.experiment.number ?? null
    React.useEffect(() => {
      onContextChange?.({
        view: activeTab,
        recommendation: selectedRecommendation ? { kind: selectedRecommendation.kind, index: selectedRecommendation.id } : null,
        improvement: improvement ? { pack: contextPack, experiment: contextExperiment } : null,
      })
    }, [activeTab, selectedRecommendation, onContextChange, improvement, contextPack, contextExperiment])
    const toggleExperiment = React.useCallback((id: string) => {
      setSelectedExperimentId((cur) => (cur === id ? null : id))
      setSelectedTargetId(id.split(":")[0])
    }, [])
    // The experiments chart, in the page where the experiments bar was: one point per
    // finished experiment of the open pack, the pull request's score against main's
    // (as %), green when higher, red when lower, grey when equal, the top scorer emphasized.
    const chartPack = selectedExperiment?.target ?? targets.find((t) => t.id === selectedTargetId) ?? targets.find((t) => t.experiments.length) ?? null
    const chart = React.useMemo(() => {
      const pct = (sc: { passed: number; total: number }) => Math.round((sc.passed / Math.max(1, sc.total)) * 1000) / 10
      // main first, by default: the open pack's, or the session's own score before any pack is proposed.
      const main = chartPack?.main ?? (selectedSession ? { passed: selectedSession.score, total: selectedSession.total } : null)
      const done = (chartPack?.experiments ?? []).filter((e) => e.status === "done" && e.score)
      const top = done.length ? done.reduce((best, e) => (e.score!.pullRequest.passed >= best.score!.pullRequest.passed ? e : best), done[0]) : null
      const mainPoint = main
        ? [{ id: "main", date: selectedSession?.date ?? new Date(0).toISOString(), desktop: pct(main), mobile: pct(main), tick: "main", label: `main · ${main.passed}/${main.total}` }]
        : []
      return {
        series: [
          ...mainPoint,
          ...done.map((e) => ({
            id: `${chartPack!.id}:${e.id}`,
            date: e.startedAt,
            desktop: pct(e.score!.pullRequest),
            mobile: pct(e.score!.main),
            emphasized: e.id === top?.id,
            tick: `#${e.number}`,
            label: `Experiment ${e.number} · ${e.changes.length} change${e.changes.length === 1 ? "" : "s"} · ${EXPERIMENT_OUTCOME_TEXT[e.outcome ?? "unchanged"]} ${scoreText(e)}`,
          })),
        ],
        title: chartPack ? `Experiments Analysis · ${chartPack.id}` : "Experiments Analysis",
        description: top
          ? `Pull request score against main per experiment (%). Top: experiment ${top.number}, ${scoreText(top)}`
          : main
            ? `main scores ${main.passed}/${main.total}. Each experiment you start is added here.`
            : "Each experiment you start is added here.",
        shortDescription: top ? `Top: experiment ${top.number}` : main ? `main ${main.passed}/${main.total}` : "",
      }
    }, [chartPack, selectedSession])
    const openTarget = React.useCallback((id: string) => {
      setSelectedTargetId(id)
      setActiveTab("improvement")
    }, [])
    // A pack ending awaiting confirmation (Submit, Close draft, Finish without improvement).
    const [confirm, setConfirm] = React.useState<{ pack: string; action: PackEndingAction } | null>(null)
    const packAction = React.useCallback(
      (pack: string, action: PackEndingAction) => {
        if (action === "return-to-draft") actionHandlers?.onPackAction?.(pack, action)
        else setConfirm({ pack, action })
      },
      [actionHandlers],
    )

    // Needs your attention: every outstanding action, by pack; then the work in progress.
    const attention = React.useMemo(() => {
      const items: AttentionItem[] = []
      const progress: AttentionProgress[] = []
      if (!improvement) {
        if (selectedSession && actionHandlers?.onTriggerEvaluation) {
          items.push({
            id: "evaluate",
            group: "This session",
            message: "Not evaluated for improvement yet: grade it, review the grades, and get proposals to test.",
            actions: [{ label: "Evaluate", onClick: actionHandlers.onTriggerEvaluation }],
          })
        }
        return { items, progress, complete: null }
      }
      if (improvement.stage === "grading") progress.push({ id: "grading", group: "Grading", message: "The judge is grading this session." })
      if (improvement.stage === "proposing") progress.push({ id: "proposing", group: "Improver", message: "Reading your labels and the grades to propose changes." })
      if (improvement.stage === "review" && actionHandlers?.onFinishReview) {
        items.push({
          id: "review",
          group: "Review",
          message: `Label any grade you disagree with (${improvement.review?.labelled ?? 0} labelled so far), then finish your review.`,
          actions: [{ label: "Finish review", onClick: actionHandlers.onFinishReview }],
        })
      }
      const needsGit = !improvement.git.connected && targets.some((t) => !t.finished && (t.changes.some((c) => c.decision === "pending") || nextExperiment(t).unique))
      if (needsGit) {
        items.push({
          id: "git",
          group: "GitHub",
          message: "Connect this app to GitHub to start experiments: each is committed to a draft pull request and built from that commit.",
          actions: [{ label: "Connect GitHub", onClick: () => actionHandlers?.onOpenConnections?.(improvement.git.connectionsUrl) }],
        })
      }
      for (const t of targets) {
        const pr = t.pullRequest ? `PR #${t.pullRequest.number}` : null
        for (const e of t.experiments.filter((x) => x.status === "running")) {
          const step = e.steps.find((st) => st.status === "running")
          progress.push({ id: `run-${t.id}-${e.id}`, group: t.id, message: `Experiment ${e.number}${step ? ` · ${step.label}${step.detail ? ` (${step.detail})` : ""}` : ""}` })
        }
        if (t.finished) {
          if (t.pullRequest && t.prState === "ready" && actionHandlers?.onOpenPullRequest) {
            items.push({
              id: `review-pr-${t.id}`,
              group: t.id,
              message: `${pr} is ready for review on GitHub.`,
              actions: [{ label: "Review pull request", onClick: () => actionHandlers.onOpenPullRequest?.(t.pullRequest!.url) }],
            })
          }
          continue
        }
        const pending = t.changes.filter((c) => c.decision === "pending").length
        if (pending) {
          items.push({ id: `pending-${t.id}`, group: t.id, message: `${pending} proposal${pending > 1 ? "s" : ""} await${pending > 1 ? "" : "s"} your decision.`, actions: [{ label: "Review proposals", variant: "secondary", onClick: () => openTarget(t.id) }] })
        }
        const next = nextExperiment(t)
        const running = t.experiments.some((e) => e.status === "running")
        if (next.unique && improvement.git.connected && !running && actionHandlers?.onTestApproved) {
          items.push({
            id: `start-${t.id}`,
            group: t.id,
            message: `An approved group of ${next.changes.length} change${next.changes.length > 1 ? "s" : ""} (${next.changes.map((n) => `#${n}`).join(", ")}) hasn't been tested.`,
            actions: [{ label: `Start experiment ${next.number}`, onClick: () => { openTarget(t.id); actionHandlers.onTestApproved?.(t.id) } }],
          })
        }
        // The candidate's actions live on its row in the pack's experiments table: here, only where to go.
        const open = [{ label: "Open", variant: "secondary" as const, onClick: () => openTarget(t.id) }]
        const usable = [...t.experiments].reverse().find((e) => e.outcome === "improved" && !getBlockedReason(t, e))
        const endings = packEndings(t).map((e) => e.action)
        if (endings.includes("return-to-draft")) {
          const why = t.headStatus === "stale" ? "main changed" : t.headStatus === "diverged" ? "its head matches no experiment" : "its candidate isn't an improvement"
          items.push({ id: `ready-${t.id}`, group: t.id, message: `${pr} was marked ready on GitHub without a validated candidate (${why}): return it to draft.`, actions: open })
        } else if (endings.includes("submit-for-review")) {
          const head = t.experiments.find((e) => e.id === candidateOf(t))
          items.push({ id: `submit-${t.id}`, group: t.id, message: `${pr}'s candidate, experiment ${head?.number} (${head ? scoreText(head) : ""}), improved on main: submit it or close the draft.`, actions: open })
        } else if (usable) {
          items.push({ id: `use-${t.id}`, group: t.id, message: `Experiment ${usable.number} improved on main (${scoreText(usable)}) but isn't the pull request's candidate.`, actions: open })
        } else if (endings.includes("finish-without-improvement") && !pending && !next.unique && !running) {
          items.push({ id: `finish-${t.id}`, group: t.id, message: "No improved candidate, and nothing left to test: finish the pack.", actions: open })
        }
      }
      // The pull-request stage: every pack finished, a PR still awaiting review: each such pack, with its PR.
      if (targets.length && targets.every((t) => t.finished) && !targets.every(packResolved)) {
        const prItems: AttentionItem[] = targets
          .filter((t) => t.pullRequest && !packResolved(t))
          .map((t) => ({
            id: `pr-${t.id}`,
            group: t.id,
            message: `PR #${t.pullRequest!.number} is ${t.prState === "ready" ? "ready for review" : t.prState ?? "open"} on GitHub.`,
            actions: [{ label: "Open pull request", onClick: () => actionHandlers?.onOpenPullRequest?.(t.pullRequest!.url) }],
          }))
        return { items: prItems, progress: [], complete: null }
      }
      // A pack where the person already acted on a proposal leaves the list; when every pack has, the list is hidden.
      const acted = (t: (typeof targets)[number]) => t.changes.some((c) => c.decision !== "pending")
      if (targets.length && targets.every(acted)) return { items: [], progress: [], complete: null }
      const actedPacks = new Set(targets.filter(acted).map((t) => t.id))
      const keep = <T extends { group: string }>(rows: T[]) => rows.filter((r) => !actedPacks.has(r.group))
      items.splice(0, items.length, ...keep(items))
      progress.splice(0, progress.length, ...keep(progress))
      const complete =
        improvement.stage === "done"
          ? { title: "Evaluation complete", message: "All pack improvements and pull requests have been resolved." }
          : improvement.stage === "nothing-to-improve"
            ? { title: "Evaluation complete", message: "The improver found nothing to propose from this evaluation." }
            : null
      return { items, progress, complete }
    }, [improvement, targets, selectedSession, actionHandlers, openTarget])

    // The Offline workflow's next step, as the banner's items: one stage at a time.
    const offlineAttention = React.useMemo(() => {
      const items: AttentionItem[] = []
      const progress: AttentionProgress[] = []
      const offline = data?.offline
      const queues = offline?.queues ?? []
      const focus = offlineFocus(offline)
      const group = focus?.name ?? "This session"
      const openDataset = (id: string) => () => actionHandlers?.onOpenDataset?.(id)
      // 1. Annotate
      if (!queues.length) {
        items.push({
          id: "offline-annotate",
          group: "This session",
          message: "Select turns on Turns and add them to an annotation queue.",
          actions: [{ label: "Open Turns", onClick: () => setActiveTab("turns") }],
        })
        return { items, progress, complete: null }
      }
      const toLabel = queues.filter((q) => q.pending > 0)
      if (toLabel.length) {
        for (const q of toLabel)
          items.push({
            id: `offline-label-${q.id}`,
            group: q.name,
            message: `${q.pending} item${q.pending > 1 ? "s" : ""} to label: give each a pass or fail and its expected output, then add it to a dataset.`,
            actions: [{ label: "Open queue", onClick: () => actionHandlers?.onOpenQueue?.(q.id) }],
          })
        return { items, progress, complete: null }
      }
      // 2. Dataset
      const unsaved = queues.filter((q) => q.notInDataset > 0)
      if (unsaved.length || !focus) {
        for (const q of unsaved.length ? unsaved : queues)
          items.push({
            id: `offline-dataset-${q.id}`,
            group: q.name,
            message: `${q.notInDataset || "The"} labeled item${q.notInDataset === 1 ? " isn't" : "s aren't"} in a dataset yet: add them with their expected output.`,
            actions: [{ label: "Open queue", onClick: () => actionHandlers?.onOpenQueue?.(q.id) }],
          })
        return { items, progress, complete: null }
      }
      // 3. Improve
      if (focus.building) {
        progress.push({ id: "offline-building", group, message: "Committing the approved changes to the pull request and building them." })
        return { items, progress, complete: null }
      }
      if (!focus.built) {
        const target = targets.find((t) => t.id === focus.pack && !t.finished)
        const pending = target?.changes.filter((c) => c.decision === "pending").length ?? 0
        const next = target ? nextExperiment(target) : null
        // An approved group can be built while other proposals still wait for a decision, as Online.
        if (target && next && actionHandlers?.onStartOfflineExperiment) {
          items.push({
            id: "offline-build",
            group,
            message: `Build the approved changes (${next.changes.map((n) => `#${n}`).join(", ")}) for ${focus.name}.`,
            actions: [{ label: "Start experiment", onClick: () => actionHandlers.onStartOfflineExperiment?.(target.id, focus.id) }],
          })
        }
        if (pending) {
          items.push({
            id: "offline-proposals",
            group,
            message: `${pending} proposal${pending > 1 ? "s" : ""} await${pending > 1 ? "" : "s"} your decision.`,
            actions: [
              {
                label: "Review proposals",
                variant: next ? "secondary" : undefined,
                onClick: () => {
                  setActiveTab("offline")
                  if (target) setSelectedTargetId(target.id)
                },
              },
            ],
          })
        }
        if (!items.length) {
          items.push({
            id: "offline-ask",
            group,
            message: `Ask the improver to improve ${focus.pack} for ${focus.name}, then approve its proposals.`,
            actions: onOpenAgent ? [{ label: "Open chat", onClick: onOpenAgent }] : [],
          })
        }
        return { items, progress, complete: null }
      }
      // 4. Baseline, 5. Improved
      for (const [kind, run] of [["baseline", focus.baseline], ["improved", focus.improved]] as const) {
        if (run && !runDone(run) && run.status !== "failed") {
          progress.push({ id: `offline-${kind}`, group, message: `The ${kind} run on ${focus.name}: ${runText(run)}.` })
          return { items, progress, complete: null }
        }
        if (!runDone(run)) {
          items.push({
            id: `offline-run-${kind}`,
            group,
            message:
              kind === "baseline"
                ? `Run the baseline on ${focus.name}: the production instructions.${run?.status === "failed" ? " The last run failed." : ""}`
                : `Run improved on ${focus.name}: the built changes.${run?.status === "failed" ? " The last run failed." : ""}`,
            actions: [{ label: "Open dataset", onClick: openDataset(focus.id) }],
          })
          return { items, progress, complete: null }
        }
      }
      // 6. Approve
      if (!focus.approved) {
        items.push({
          id: "offline-approve",
          group,
          message: "Compare baseline and improved, then approve the result. Not as expected? Ask the improver for changes and run improved again.",
          actions: [{ label: "Open dataset", onClick: openDataset(focus.id) }],
        })
        return { items, progress, complete: null }
      }
      return {
        items,
        progress,
        complete: { title: "Offline improvement approved", message: `The pull request for ${focus.name} is ready for review, and CI is running on it.` },
      }
    }, [data?.offline, targets, actionHandlers, onOpenAgent, setActiveTab])

    // The experiments chart and the clicked experiment's details: a section of its own,
    // dragged smaller to minimize it and larger to expand it, like the page's other sections.
    // Not on the Experiments landing table: the graph is one pack's, so it shows once a pack is open.
    const onExperimentsLanding = activeTab === "improvement" && !targets.some((t) => t.id === selectedTargetId)
    const experimentsPanel: React.ReactNode = selectedSession && !onExperimentsLanding && activeTab !== "offline" ? (
      <div className="flex h-full min-h-0 flex-col gap-2 overflow-auto px-4 py-2">
          <div className="h-56 shrink-0">
            <DashboardChart
              series={chart.series}
              title={chart.title}
              description={chart.description}
              shortDescription={chart.shortDescription}
              timeRanges={[{ value: "10", label: "Last 10" }, { value: "20", label: "Last 20" }, { value: "30", label: "Last 30" }]}
              desktopLabel="Pull request"
              mobileLabel="main"
              showMobile
              mobileColor="var(--muted-foreground)"
              filled={false}
              yDomain={["dataMin - 2", "dataMax + 2"]}
              xAxis="sequence"
              onPointClick={(point) => point.id && point.id !== "main" && toggleExperiment(point.id)}
              selectedPointId={selectedExperimentId}
              className="p-0"
              chartClassName="flex-1 min-h-[100px]"
            />
          </div>
        {selectedExperiment && (
          <TaskQueue
            key={selectedExperimentId ?? undefined}
            showStop={false}
            title={`${TARGET_LABEL[selectedExperiment.target.kind]} · ${selectedExperiment.target.id} · experiment ${selectedExperiment.experiment.number} · ${selectedExperiment.experiment.changes.length} change${
              selectedExperiment.experiment.changes.length === 1 ? "" : "s"
            } (${selectedExperiment.experiment.changes.map((n) => `#${n}`).join(", ")}) · ${
              selectedExperiment.experiment.status === "running"
                ? "running"
                : selectedExperiment.experiment.outcome
                  ? `${EXPERIMENT_OUTCOME_TEXT[selectedExperiment.experiment.outcome]} · main → pull request ${scoreText(selectedExperiment.experiment)}`
                  : "no result"
            }`}
            tasks={selectedExperiment.experiment.steps.map((st) => ({ id: st.id, command: st.label, title: st.detail ? `${st.label} · ${st.detail}` : st.label, status: st.status }))}
            action={
              selectedExperiment.target.head === selectedExperiment.experiment.id ? (
                <span className="text-xs text-muted-foreground">In the pull request</span>
              ) : undefined
            }
          />
        )}
      </div>
    ) : null
    // One banner, always at the top of the session's content: where the improvement is
    // (the StageTrack) and what to do next; only its content changes with the state.
    const openPack = targets.find((t) => t.id === selectedTargetId) ?? null
    const confirmTarget = confirm ? targets.find((t) => t.id === confirm.pack) ?? null : null
    const confirmText = (() => {
      if (!confirm || !confirmTarget) return null
      const pr = confirmTarget.pullRequest ? `PR #${confirmTarget.pullRequest.number}` : "its draft pull request"
      const head = confirmTarget.experiments.find((e) => e.id === confirmTarget.head)
      const pending = confirmTarget.changes.filter((c) => c.decision === "pending").length
      const untested = confirmTarget.changes.filter((c) => c.decision === "approved" && !(head?.changes ?? []).includes(c.number)).map((c) => `#${c.number}`)
      const outstanding = [pending ? `${pending} undecided proposal${pending > 1 ? "s" : ""}` : null, untested.length ? `approved changes ${untested.join(", ")} that weren't tested` : null].filter(Boolean).join(" and ")
      if (confirm.action === "submit-for-review") {
        return {
          title: `Submit ${confirm.pack} for review?`,
          description: `${pr} is marked ready for review with experiment ${head?.number}'s changes, and the pack is finished.${outstanding ? ` These won't be pursued: ${outstanding}.` : ""}`,
          label: "Submit for review",
          destructive: false,
        }
      }
      if (confirm.action === "close-draft") {
        return {
          title: "Close the draft without submitting?",
          description: `${pr} is closed and its improved candidate (experiment ${head?.number}) discarded. Every proposal becomes Not pursued, and the pack is finished.`,
          label: "Close draft",
          destructive: true,
        }
      }
      return {
        title: `Finish ${confirm.pack} without improvement?`,
        description: `${confirmTarget.pullRequest ? `${pr} is closed. ` : ""}Every proposal becomes Not pursued, and the pack is finished.`,
        label: "Finish without improvement",
        destructive: true,
      }
    })()
    // Above the session's content: the milestones, what needs the person, and the confirmation of a pack ending.
    const improvementBanner: React.ReactNode = selectedSession ? (
      <>
        <div className="border-b px-4 py-1.5">
          <StageTrack stages={workflow === "offline" && data?.offline ? offlineMilestonesOf(data?.offline, targets.some((t) => t.changes.some((c) => c.decision === "pending"))) : milestonesOf(improvement)} />
        </div>
        {workflow === "offline" && data?.offline ? (
          <AttentionList items={offlineAttention.items} inProgress={offlineAttention.progress} complete={offlineAttention.complete} />
        ) : (
          <AttentionList items={attention.items} inProgress={attention.progress} complete={attention.complete} />
        )}
        {/* A pack's details are open: where they sit, and the way back to the table of packs. */}
        {activeTab === "improvement" && openPack && (
          <div className="border-b px-4 py-1.5">
            <AppBreadcrumb
              items={[
                {
                  label: "Experiments",
                  onClick: (ev) => {
                    ev.preventDefault()
                    setSelectedTargetId(null)
                  },
                },
                { label: `${TARGET_LABEL[openPack.kind]} · ${openPack.id}`, isCurrentPage: true },
              ]}
            />
          </div>
        )}
        {confirm && confirmText && (
          <ConfirmDialog
            open
            onOpenChange={(open) => !open && setConfirm(null)}
            title={confirmText.title}
            description={confirmText.description}
            confirmLabel={confirmText.label}
            destructive={confirmText.destructive}
            onConfirm={() => {
              actionHandlers?.onPackAction?.(confirm.pack, confirm.action)
              setConfirm(null)
            }}
          />
        )}
      </>
    ) : null

    const ownView: React.ReactNode = (() => {
      switch (activeTab) {
        case "turns":
          return (
            <TurnTimeline
              turns={data?.turns ?? []}
              traceNotices={data?.traceNotices}
              onOpenTrace={actionHandlers?.onOpenTrace}
              onAskAboutTurn={askHandlers.onAskAboutTurn}
              selectedTurnIds={actionHandlers?.onAddTurnsToQueue ? selectedTurnIds : undefined}
              onToggleTurn={actionHandlers?.onAddTurnsToQueue ? toggleTurn : undefined}
              selectionActions={
                actionHandlers?.onAddTurnsToQueue ? [{ id: "queue", label: "Add to annotation queue", onClick: () => setQueueDialogOpen(true) }] : undefined
              }
            />
          )
        case "feedback":
          return (
            <EnhancedDataTable
              data={(data?.feedback ?? []).map((f) => ({
                id: f.id,
                rating: f.rating === "positive" ? "👍 positive" : "👎 negative",
                details: f.details ?? "",
                reply: f.reply ?? "",
                agent: f.agent ?? "orchestrator",
                turn: f.turnId ? f.turnId.slice(0, 8) : "",
                at: f.at,
              }))}
              tableSchema={FEEDBACK_TABLE}
              rowActions={[]}
            />
          )
        case "offline":
        case "improvement":
          return (
            <EvalImprovementPanel
              className="p-4"
              targets={targets}
              gitConnected={improvement?.git.connected ?? false}
              selectedTargetId={selectedTargetId}
              onSelectTarget={setSelectedTargetId}
              onApproveChange={actionHandlers?.onApproveChange}
              onRejectChange={actionHandlers?.onRejectChange}
              onTestApproved={
                activeTab === "offline"
                  ? (() => {
                      const focus = offlineFocus(data?.offline)
                      return focus && actionHandlers?.onStartOfflineExperiment ? (targetId: string) => actionHandlers.onStartOfflineExperiment?.(targetId, focus.id) : undefined
                    })()
                  : actionHandlers?.onTestApproved
              }
              onPackAction={packAction}
              onOpenPullRequest={actionHandlers?.onOpenPullRequest}
              selectedExperimentId={selectedExperimentId}
              onSelectExperiment={(pack, experimentId) => toggleExperiment(`${pack}:${experimentId}`)}
              onUseExperiment={actionHandlers?.onUseExperiment}
            />
          )
        case "rewards":
          return (
            <EnhancedDataTable
              data={(data?.rewards ?? []).map((r) => ({
                id: r.id,
                turn: r.turnId.slice(0, 8),
                agent: r.agent,
                model: r.model ?? "",
                reward: r.reward === null ? "—" : r.gated ? "0 (guardrail)" : r.reward.toFixed(2),
                definition: r.definition,
                breakdown: r.breakdown.join(" · "),
                at: r.at,
              }))}
              tableSchema={REWARDS_TABLE}
              rowActions={[]}
            />
          )
        default:
          return null
      }
    })()
    // The open view, below the experiments section when there is one.
    const viewContent: React.ReactNode = OWN_VIEWS.has(activeTab) ? (
      <div className="h-full overflow-auto p-4">{ownView}</div>
    ) : sessionDetails ? (
      <EvalSessionDetailsPanel
        sessionDetails={sessionDetails}
        activeTab={activeTab}
        actionHandlers={askHandlers}
        workflowContent={workflowContent}
        onSelectRecommendation={(kind, id) => setSelectedRecommendation({ kind, id })}
        recommendationDetail={recommendationDetail}
      />
    ) : null

    return (
      <>
      <div className={cn("h-full w-full overflow-hidden bg-background", className)}>
        <SectionLayout
          dragHandleColor="border"
          orientation="vertical"
          resizable={true}
          padded={false}
          className="h-full"
          storageKey="eval-dashboard-outer"
          sections={[
            {
              id: "content",
              defaultSize: 100,
              minSize: 40,
              variant: "ghost",
              content: (
                <div className="h-full w-full min-h-0">
                  <SectionLayout
                    dragHandleColor="border"
                    orientation="horizontal"
                    resizable={false}
                    padded={false}
                    sections={[
                      ...(showInbox ? [{
                        id: "inbox",
                        defaultSize: 25,
                        minSize: 20,
                        maxSize: 45,
                        content: (
                          <InboxPanel
                            items={inboxItems}
                            selectedItemId={inbox.selectedItemId}
                            onSelectItem={inbox.onSelectItem}
                            searchPlaceholder="Search sessions..."
                            searchQuery={inbox.searchQuery}
                            onSearchQueryChange={inbox.onSearchQueryChange}
                            onEndReached={inbox.onLoadMore}
                            isLoadingMore={inbox.isLoadingMore}
                            isLoading={inbox.isLoading}
                            emptyMessage={inbox.error || "No sessions found"}
                            className="h-full bg-muted/5 border-r"
                            title="Sessions"
                          />
                        )
                      }] : []),
                      {
                        id: "details",
                        defaultSize: showInbox ? 75 : 100,
                        minSize: 50,
                        header: sessionDetails ? {
                          showTitle: false,
                          showSidebarToggle: false,
                          tabsPosition: "center",
                          buttonSwitcherProps: {
                            // Grouped by what is looked at; views offered only when the consumer provides their data.
                            items: [
                              ...(data?.turns ? [{ name: "Turns", id: "turns", group: "Session" }] : []),
                              { name: "Outputs", id: "outputs", group: "Session" },
                              { name: "Session Instructions", id: "prompts", group: "Session" },
                              ...(data?.feedback ? [{ name: "Feedback", id: "feedback", group: "Session" }] : []),
                              { name: "Golden Evals", id: "golden-evals", group: "Grading" },
                              { name: "Recommendations", id: "recommendations", group: "Grading" },
                              ...(data?.improvement ? [{ name: "Online", id: "improvement", group: "Experiments" }] : []),
                              ...(data?.offline ? [{ name: "Offline", id: "offline", group: "Experiments" }] : []),
                              ...(workflowContent ? [{ name: "Workflow", id: "workflow", group: "Eval run" }] : []),
                              ...(data?.rewards ? [{ name: "Rewards", id: "rewards", group: "Eval run" }] : []),

                            ],
                            activeId: activeTab,
                            onSelect: setActiveTab,
                            placeholder: "Select View",
                          },
                          chatToggleProps: {
                            isOpen: showInbox,
                            label: showInbox ? "Hide Inbox" : "Show Inbox",
                            onClick: () => setShowInbox(!showInbox)
                          },
                          actions: actionHandlers?.onTriggerEvaluation ? (
                            <div className="flex items-center gap-2">
                              <EvalTriggerButton onClick={actionHandlers.onTriggerEvaluation} loading={actionHandlers.isTriggering} />
                              {actionHandlers.onDownloadPrompt && (
                                <IconButton onClick={handleDownloadClick} variant="outline" size="sm" className="h-8 w-8 p-0" title={isDownloading ? 'Preparing...' : 'Download Prompt'} icon={isDownloading ? 'loader-2' : 'download'} iconClassName={`w-4 h-4${isDownloading ? ' animate-spin' : ''}`} />
                              )}
                            </div>
                          ) : undefined,
                        } : undefined,
                        content: sessionDetails ? (
                          <div className="flex h-full min-h-0 flex-col">
                            {improvementBanner}
                            <div className="min-h-0 flex-1">
                              {experimentsPanel ? (
                                <SectionLayout
                                  // Opening an experiment's details gives the section the room they need;
                                  // each size is kept apart, so closing them returns to the chart's size.
                                  key={selectedExperiment ? "details" : "chart"}
                                  dragHandleColor="border"
                                  orientation="vertical"
                                  resizable={true}
                                  padded={false}
                                  className="h-full"
                                  storageKey={selectedExperiment ? "eval-dashboard-experiments-details" : "eval-dashboard-experiments"}
                                  sections={[
                                    { id: "experiments", defaultSize: selectedExperiment ? 70 : 40, minSize: 8, maxSize: 90, content: <div className="h-full border-b">{experimentsPanel}</div> },
                                    { id: "view", defaultSize: selectedExperiment ? 30 : 60, minSize: 10, content: viewContent },
                                  ]}
                                />
                              ) : (
                                viewContent
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="flex-1 flex items-center justify-center text-muted-foreground bg-background h-full">
                            Select a session to view details
                          </div>
                        )
                      },
                    ]}
                  />
                </div>
              )
            }
          ]}
        />
        </div>
        <a ref={downloadRef} style={{ display: 'none' }} />
        {actionHandlers?.onAddTurnsToQueue && (
          <AnnotationQueueDialog
            open={queueDialogOpen}
            onOpenChange={setQueueDialogOpen}
            itemCount={selectedTurnIds.length}
            queues={data?.queueOptions ?? []}
            datasets={data?.datasetOptions ?? []}
            onSubmit={(choice) => {
              actionHandlers.onAddTurnsToQueue?.(selectedTurnIds, choice)
              setSelectedTurnIds([])
              setQueueDialogOpen(false)
            }}
          />
        )}
      </>
    )
  }
)
 
EvalDashboardFeature.displayName = "EvalDashboardFeature"
