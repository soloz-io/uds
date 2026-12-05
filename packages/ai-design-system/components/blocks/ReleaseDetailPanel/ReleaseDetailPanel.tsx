import * as React from "react"
import { DYNAMIC_TABLE_SCHEMA_VERSION, dynamicTableSchema } from "ui-schema-contracts"
import { AppBreadcrumb } from "@/components/composites/AppBreadcrumb"
import { AttentionList, type AttentionItem, type AttentionProgress } from "@/components/composites/AttentionList"
import { EnhancedDataTable } from "@/components/composites/DataTable"
import { StageTrack, type StageTrackStage } from "@/components/composites/StageTrack"
import { TaskQueue } from "@/components/composites/TaskQueue"
import { Badge } from "@/components/primitives/Badge"
import { Button } from "@/components/primitives/Button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/primitives/Card"
import { Icon } from "@/components/primitives/Icon"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/primitives/Tabs"
import { cn } from "@/lib/utils"

const CHANGES_TABLE = dynamicTableSchema.parse({
  schemaVersion: DYNAMIC_TABLE_SCHEMA_VERSION,
  rowKey: "id",
  enableRowSelection: false,
  enablePagination: true,
  emptyMessage: "No structural changes recorded in this release plan.",
  columns: [
    { key: "kind", label: "Kind", width: 140 },
    { key: "name", label: "Name", width: 220 },
    { key: "operation", label: "Change", renderType: "badge", width: 120 },
    { key: "detail", label: "Detail" },
  ],
})

export interface ReleaseDetailActionItem {
  kind: "chat" | "pr" | "live"
  label: string
  url?: string | null
}

export interface ReleaseDetailData {
  id: string
  title: string
  version: string | null
  digest: string | null
  deployedByLabel: string | null
  prNumber: number | null
  prUrl: string | null
  headSha: string | null
  commitSha: string | null
  changes: { summary: string }
  status: string
  statusDetail: string | null
  updatedAt: string
  changesUrl: string | null
  milestones: Array<{
    id: string
    label: string
    status: "completed" | "active" | "waiting" | "failed" | "upcoming"
    detail?: string | null
  }>
  attentionItems: Array<{
    id: string
    title: string
    description: string
    waitingOn?: "member" | "publisher" | "releaser" | null
    actions: ReleaseDetailActionItem[]
  }>
  inProgressItems: Array<{
    id: string
    title: string
    description: string
  }>
  approvals: Array<{
    id: string
    action: string
    status: string
    voidReason: string | null
    requiredRelation: string
    requestedAt: string
    answeredBy: string | null
    answeredAt: string | null
    usedAt: string | null
    failureReason: string | null
    treeHash: string | null
    headSha: string | null
    planId: string | null
  }>
  planRows: Array<{
    id: string
    kind: string
    name: string
    operation: string
    detail: string
  }>
  log: Array<{
    id: string
    title: string
    description: string
    status: "completed" | "running" | "pending" | "failed" | "cancelled"
    error?: string | null
  }>
  impact: {
    holdRequired: boolean
    confirmedAt: string | null
    confirmedBy: string | null
    affectedExperiments: unknown[]
    strandedRuns: Array<{ workflow: string; state: string; count: number }>
  } | null
  reconcilers: Array<{
    reconciler: string
    status: string
    condition: string | null
    attempts: number
    nextAttemptAt: string | null
  }>
}

export interface ReleaseDetailPanelProps {
  release: ReleaseDetailData
  onBack?: () => void
  onOpenPullRequest?: (url: string) => void
  onOpenChat?: () => void
  onOpenLive?: () => void
  error?: string | null
  className?: string
}

function breadcrumbLabelOf(release: ReleaseDetailData): string {
  if (release.version) return release.version
  if (release.prNumber !== null) return `PR #${release.prNumber}`
  return release.title
}

/**
 * ReleaseDetailPanel Block
 *
 * Displays detailed milestone progress, attention items, metadata, approvals,
 * structural plan changes, and chronological logs for a selected release.
 */
export const ReleaseDetailPanel = React.memo<ReleaseDetailPanelProps>(
  ({
    release,
    onBack,
    onOpenPullRequest,
    onOpenChat,
    onOpenLive,
    error,
    className,
  }) => {
    const stages: StageTrackStage[] = release.milestones.map((m) => ({
      id: m.id,
      label: m.label,
      status: m.status,
      detail: m.detail ?? undefined,
    }))

    const triggerAction = (action: ReleaseDetailActionItem) => {
      if (action.kind === "chat") {
        onOpenChat?.()
      } else if (action.kind === "pr" && action.url) {
        if (onOpenPullRequest) onOpenPullRequest(action.url)
        else if (typeof window !== "undefined") window.open(action.url, "_blank", "noopener,noreferrer")
      } else if (action.kind === "live") {
        onOpenLive?.()
      }
    }

    const attentionItems: AttentionItem[] = release.attentionItems.map((item) => ({
      id: item.id,
      group: item.waitingOn ? `Waiting on ${item.waitingOn}` : item.title,
      message: `${item.title} — ${item.description}`,
      actions: item.actions.map((act, idx) => ({
        label: act.label,
        variant: idx === 0 ? "primary" : "secondary",
        onClick: () => triggerAction(act),
      })),
    }))

    const inProgress: AttentionProgress[] = release.inProgressItems.map((p) => ({
      id: p.id,
      group: p.title,
      message: p.description,
    }))

    const complete =
      release.status === "Active" &&
      attentionItems.length === 0 &&
      inProgress.length === 0
        ? {
            title: `${release.version ?? release.title} is Active`,
            message: release.deployedByLabel ?? "All checks passed and reconcilers converged.",
          }
        : null

    return (
      <div className={cn("flex h-full min-h-0 flex-col bg-background text-foreground", className)}>
        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 border-b border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive"
          >
            <Icon name="alert-circle" className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0 flex-1">{error}</div>
          </div>
        ) : null}

        <div className="flex items-center justify-between border-b px-4 py-2">
          <AppBreadcrumb
            items={[
              {
                label: "Releases",
                onClick: (ev) => {
                  ev.preventDefault()
                  onBack?.()
                },
              },
              { label: breadcrumbLabelOf(release), isCurrentPage: true },
            ]}
          />
          <div className="flex items-center gap-2">
            <Badge variant={release.status === "Failed" || release.status === "Checks failed" ? "destructive" : "secondary"}>
              {release.status}
            </Badge>
            {release.prUrl && (
              <Button size="sm" variant="outline" asChild>
                <a href={release.prUrl} target="_blank" rel="noopener noreferrer">
                  <Icon name="git-pull-request" className="mr-1.5 h-3.5 w-3.5" />
                  PR #{release.prNumber}
                </a>
              </Button>
            )}
          </div>
        </div>

        <div className="border-b px-4 py-1.5">
          <StageTrack stages={stages} />
        </div>

        <AttentionList items={attentionItems} inProgress={inProgress} complete={complete} />

        <div className="min-h-0 flex-1 overflow-auto p-4">
          <Tabs defaultValue="details" className="grid gap-4">
            <TabsList>
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="changes">Changes</TabsTrigger>
              <TabsTrigger value="log">Log</TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="grid gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>{release.title}</CardTitle>
                  <CardDescription>
                    {release.deployedByLabel ?? release.statusDetail ?? release.status}
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <div className="text-xs text-muted-foreground">Version</div>
                    <div className="font-mono">{release.version ?? "—"}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Digest</div>
                    <div className="truncate font-mono" title={release.digest ?? undefined}>
                      {release.digest ?? "—"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Merge commit</div>
                    <div className="font-mono">{release.commitSha ? release.commitSha.slice(0, 12) : "—"}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Pull request / head</div>
                    <div className="font-mono">
                      {release.prNumber !== null ? `#${release.prNumber}` : "—"}
                      {release.headSha ? ` (${release.headSha.slice(0, 7)})` : ""}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">How deployed</div>
                    <div>{release.deployedByLabel ?? "Not deployed"}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Last updated</div>
                    <div>{release.updatedAt}</div>
                  </div>
                </CardContent>
              </Card>

              {release.impact && (
                <Card>
                  <CardHeader>
                    <CardTitle>Release impact</CardTitle>
                    <CardDescription>
                      {release.impact.holdRequired
                        ? release.impact.confirmedAt
                          ? `Confirmed by ${release.impact.confirmedBy ?? "releaser"} at ${release.impact.confirmedAt}`
                          : "Hold required — awaiting confirmation"
                        : "No impact hold"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-2 text-xs">
                    <div>Affected experiments: {release.impact.affectedExperiments.length}</div>
                    <div>
                      Stranded runs:{" "}
                      {release.impact.strandedRuns.length > 0
                        ? release.impact.strandedRuns
                            .map((s) => `${s.workflow} (${s.state}: ${s.count})`)
                            .join(", ")
                        : "0"}
                    </div>
                  </CardContent>
                </Card>
              )}

              {release.reconcilers.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Reconcilers</CardTitle>
                    <CardDescription>Live state convergence for this release.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-2 text-sm">
                    {release.reconcilers.map((rec) => (
                      <div key={rec.reconciler} className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium capitalize">{rec.reconciler}</span>
                          <Badge variant={rec.status === "converged" ? "secondary" : rec.status === "failed" ? "destructive" : "outline"}>
                            {rec.status}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {[
                            `attempts: ${rec.attempts}`,
                            rec.condition,
                            rec.nextAttemptAt ? `next retry: ${rec.nextAttemptAt}` : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Approvals</CardTitle>
                  <CardDescription>
                    {release.approvals.length > 0
                      ? "Every governance gate bound to this release."
                      : "No Waypoint approvals recorded for this release."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-2">
                  {release.approvals.map((app) => (
                    <div key={app.id} className="grid gap-1 rounded-md border p-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium uppercase">{app.action}</span>
                          <Badge variant={app.status === "rejected" || app.status === "refused" ? "destructive" : "outline"}>
                            {app.status}
                          </Badge>
                          <span className="text-muted-foreground">requires {app.requiredRelation}</span>
                        </div>
                        <span className="text-muted-foreground">{app.requestedAt}</span>
                      </div>
                      <div className="text-muted-foreground">
                        {[
                          app.answeredBy ? `answered by ${app.answeredBy}` : null,
                          app.answeredAt ? `at ${app.answeredAt}` : null,
                          app.usedAt ? `used at ${app.usedAt}` : null,
                          app.treeHash ? `tree ${app.treeHash.slice(0, 12)}` : null,
                          app.headSha ? `head ${app.headSha.slice(0, 7)}` : null,
                          app.planId ? `plan ${app.planId.slice(0, 12)}` : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </div>
                      {(app.voidReason || app.failureReason) && (
                        <div className="text-destructive">{app.voidReason ?? app.failureReason}</div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="changes" className="grid gap-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">{release.changes.summary}</div>
                {release.changesUrl && (
                  <Button size="sm" variant="outline" asChild>
                    <a href={release.changesUrl} target="_blank" rel="noopener noreferrer">
                      <Icon name="external-link" className="mr-1.5 h-3.5 w-3.5" />
                      View changes
                    </a>
                  </Button>
                )}
              </div>
              <EnhancedDataTable
                data={release.planRows.map((row) => ({ ...row }))}
                tableSchema={CHANGES_TABLE}
                rowActions={[]}
              />
            </TabsContent>

            <TabsContent value="log" className="grid gap-4">
              <TaskQueue
                showStop={false}
                title={`Release log (${release.log.length} stage${release.log.length === 1 ? "" : "s"})`}
                tasks={release.log.map((entry) => ({
                  id: entry.id,
                  command: entry.title,
                  title: entry.title,
                  description: entry.description,
                  status: entry.status,
                  error: entry.error ?? undefined,
                }))}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    )
  },
)

ReleaseDetailPanel.displayName = "ReleaseDetailPanel"
