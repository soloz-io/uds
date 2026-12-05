export type ReleaseLifecycleStatus =
  | "Rejected"
  | "Closed"
  | "Failed"
  | "Active"
  | "Superseded"
  | "Activating"
  | "Merged"
  | "Checks failed"
  | "Held"
  | "Ready to deploy"
  | "Checks running";

export type ReleaseDeployedBy = "waypoint" | "outside_waypoint" | "merged_unconfirmed" | null;

export type ReleaseMilestoneStatus = "completed" | "active" | "waiting" | "failed" | "upcoming";

export interface ReleaseMilestone {
  id: "published" | "checks" | "impact" | "deploy" | "activation" | "reconciled"
  label: string
  status: ReleaseMilestoneStatus
  detail?: string | null
}

export interface ReleaseAttentionAction {
  kind: "chat" | "pr" | "live"
  label: string
  url?: string | null
}

export interface ReleaseAttentionItem {
  id: string
  title: string
  description: string
  waitingOn?: "member" | "publisher" | "releaser" | null
  actions: ReleaseAttentionAction[]
}

export interface ReleaseInProgressItem {
  id: string
  title: string
  description: string
}

export interface ReleasePlanRow {
  id: string
  kind: string
  name: string
  operation: "create" | "change" | "delete" | "open" | "close" | "stranded"
  detail: string
}

export interface ReleaseApprovalDetail {
  id: string
  action: "pull" | "publish" | "confirm_impact" | "deploy"
  status: string
  voidReason: string | null
  requiredRelation: "member" | "publisher" | "releaser"
  requestedByPack: string | null
  sessionId: string | null
  requestedAt: string
  answeredBy: string | null
  answeredAt: string | null
  usedAt: string | null
  failureReason: string | null
  treeHash: string | null
  prNumber: number | null
  headSha: string | null
  planId: string | null
}

export interface ReleaseLogEntry {
  id: string
  title: string
  description: string
  status: "completed" | "running" | "pending" | "failed" | "cancelled"
  error?: string | null
  timestamp: string | null
  actor?: string | null
}

export interface ReleaseChangeCounts {
  roles: number
  agents: number
  actions: number
  windows: number
  data: number
  summary: string
}

export interface ReleaseRowItem {
  id: string
  title: string
  version: string | null
  digest: string | null
  isActive: boolean
  deployedBy: ReleaseDeployedBy
  deployedByLabel: string | null
  prNumber: number | null
  prUrl: string | null
  prTitle: string | null
  headSha: string | null
  commitSha: string | null
  changes: ReleaseChangeCounts
  status: ReleaseLifecycleStatus
  statusDetail: string | null
  updatedAt: string
  activationRunId: string | null
}

export interface ReleaseDetailItem extends ReleaseRowItem {
  previousCommitSha: string | null
  changesUrl: string | null
  repositoryUrl: string | null
  milestones: ReleaseMilestone[]
  attentionItems: ReleaseAttentionItem[]
  inProgressItems: ReleaseInProgressItem[]
  approvals: ReleaseApprovalDetail[]
  planRows: ReleasePlanRow[]
  log: ReleaseLogEntry[]
  impact: {
    planId: string
    holdRequired: boolean
    confirmedAt: string | null
    confirmedBy: string | null
    affectedExperiments: unknown[]
    strandedRuns: Array<{ workflow: string; state: string; count: number }>
    removedRoleAssignments: Record<string, number>
  } | null
  reconcilers: Array<{
    reconciler: string
    status: string
    condition: string | null
    drift: string[] | null
    attempts: number
    nextAttemptAt: string | null
    updatedAt: string
  }>
}

export interface ReleasesFeatureProps {
  releases: ReleaseRowItem[]
  selectedRelease?: ReleaseDetailItem | null
  selectedReleaseId?: string | null
  onSelectRelease?: (id: string | null) => void
  onOpenPullRequest?: (url: string) => void
  onOpenChat?: () => void
  onOpenLive?: () => void
  error?: string | null
  loading?: boolean
  className?: string
}

export interface UseReleasesFeatureReturn {
  releases: ReleaseRowItem[]
  selectedRelease?: ReleaseDetailItem | null
  selectedReleaseId?: string | null
  onSelectRelease?: (id: string | null) => void
  onOpenPullRequest?: (url: string) => void
  onOpenChat?: () => void
  onOpenLive?: () => void
  error?: string | null
  loading?: boolean
  className?: string
}

export function useReleasesFeature(): UseReleasesFeatureReturn;
