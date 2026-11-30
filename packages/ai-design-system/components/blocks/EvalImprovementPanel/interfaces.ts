/** Which pack a target improves (ADR-063 §6): the eval-judge, or the graded builder pack. */
export type EvalImprovementTargetKind = 'judge' | 'builder';

/** An experiment's outcome (ADR-063 §8.5): the pull request's score against main's. */
export type EvalExperimentOutcome = 'improved' | 'unchanged' | 'degraded';

/** A score on all golden evals: criteria passed over criteria applicable. */
export interface EvalScore {
  passed: number;
  total: number;
}

/**
 * The person's decision on a proposal. Only approved proposals are committed
 * and tested; a rejected one stays listed and can be approved later.
 */
export type EvalChangeDecision = 'pending' | 'approved' | 'rejected' | 'submitted' | 'not_pursued';

/** What a change edits (ADR-063 §8.2): instructions, or evaluation criteria. Nothing else. */
export type EvalChangeKind = 'instructions' | 'criteria';

/** One change the improver proposes to a target pack, from the evaluation's shared evidence. */
export interface EvalProposedChange {
  id: string;
  /** Its number within its target, in the order proposed. */
  number: number;
  kind: EvalChangeKind;
  /** The change in a line. */
  title: string;
  /** Why: what in the evidence it addresses. */
  diagnosis: string;
  /** The change, as a diff. */
  diff: string;
  /** The file it changes within the pack, e.g. "agents/judge/instructions/10-decided-cases.md". */
  location: string;
  /** pending, approved or rejected while the pack iterates; submitted or not_pursued once it finished. */
  decision: EvalChangeDecision;
  /** Why it was not pursued. */
  decisionReason?: string | null;
}

/** One step of an experiment: committing the approved changes, building the pull request's head, running all golden evals. */
export interface EvalExperimentStep {
  id: string;
  label: string;
  /** cancelled: not run, because an earlier step failed. */
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  /** Progress or result, e.g. "5 of 8 records" or "Improvement demonstrated". */
  detail?: string | null;
}

/**
 * One experiment on a target pack (ADR-063 §8.3, §8.8): the pull request's
 * head holding exactly the approved group (the pack as it would be once
 * merged), run on all the pack's golden evals against main.
 */
export interface EvalExperiment {
  id: string;
  number: number;
  /** When it started (ISO): its place on the Experiments Analysis chart. */
  startedAt: string;
  /** The approved group the candidate carries, by change number. */
  changes: number[];
  status: 'running' | 'done';
  /** It stopped on an error (its `error`); it stays listed, and its group can be run again. */
  failed?: boolean;
  /** Stopped because its pack finished. */
  cancelled?: boolean;
  /** All of this candidate's changes: its own commit compared with the main it was built on. */
  changesUrl?: string | null;
  error?: string | null;
  /** main moved since it ran: its result no longer applies, so it can't be used. */
  stale?: boolean;
  /** Both sides' scores on all golden evals, once the run ends. */
  score?: { main: EvalScore; pullRequest: EvalScore } | null;
  /** improved: the pull request scores higher than main; degraded: lower; unchanged: equal. */
  outcome?: EvalExperimentOutcome | null;
  steps: EvalExperimentStep[];
}

/** One target pack of the evaluation's improvement: its proposals, its pull request and its experiments. */
export interface EvalImprovementTarget {
  /** The pack, e.g. "eval-judge" or "business-builders". */
  id: string;
  kind: EvalImprovementTargetKind;
  changes: EvalProposedChange[];
  /** main's score on the pack's golden evals: the chart's starting point. */
  main?: EvalScore | null;
  /** Opened by the first experiment, with only approved changes in it. */
  pullRequest?: { number: number; url: string } | null;
  /** The pull request: a draft while the pack iterates, ready once submitted, then merged or closed. */
  prState?: 'draft' | 'ready' | 'merged' | 'closed' | null;
  /** e.g. "Merged without a validated candidate". */
  prWarning?: string | null;
  /** How the pack finished; a finished pack is read-only. */
  finished?: { kind: 'submitted' | 'submitted_on_github' | 'closed_draft' | 'no_improvement' | 'closed_on_github' | 'merged_unvalidated' | string | null; at: string } | null;
  /** What the pull request's head is: a validated improved candidate, or why not. */
  headStatus?: 'validated' | 'stale' | 'not-improved' | 'diverged' | null;
  /** The candidate: the pull request's head commit, its link, and the experiment whose tested files it is (null: none). */
  prHead?: { commit: string; url: string; experimentId: string | null } | null;
  /**
   * The experiment whose approved group the pull request's head holds: the
   * last one started, or one restored with "Use this experiment". Its result
   * is the one reported for review and merge.
   */
  head?: string | null;
  experiments: EvalExperiment[];
}

export interface EvalImprovementPanelProps {
  /** The evaluation's target packs, one chip each. */
  targets: EvalImprovementTarget[]
  /** Whether testing can run: it commits to GitHub (ADR-059). */
  gitConnected: boolean
  /** The pack open (its details); null shows the table of packs. Uncontrolled when undefined. */
  selectedTargetId?: string | null
  /** A pack's row clicked: open its details. */
  onSelectTarget?: (targetId: string) => void
  onApproveChange?: (changeId: string) => void
  onRejectChange?: (changeId: string) => void
  onTestApproved?: (targetId: string) => void
  onOpenPullRequest?: (url: string) => void
  /** The experiment whose details are open (`<pack>:<experiment id>`), highlighted in the table. */
  selectedExperimentId?: string | null
  /** A row clicked: open that experiment's details (and highlight its chart point). */
  onSelectExperiment?: (targetId: string, experimentId: string) => void
  /** Use: set the pull request to this experiment's tested group, reusing its result. */
  onUseExperiment?: (targetId: string, experimentId: string) => void
  /** A pack ending (Submit for review, Close draft, Finish without improvement) or Return to draft, confirmed by the page. */
  onPackAction?: (targetId: string, action: PackEndingAction) => void
  className?: string
}

export type PackEndingAction = 'submit-for-review' | 'close-draft' | 'finish-without-improvement' | 'return-to-draft';
