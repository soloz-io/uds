import * as React from "react"
import { DYNAMIC_TABLE_SCHEMA_VERSION, dynamicTableSchema } from "ui-schema-contracts"
import { EnhancedDataTable } from "@/components/composites/DataTable"
import { Icon } from "@/components/primitives/Icon"
import { cn } from "@/lib/utils"

const RELEASES_TABLE = dynamicTableSchema.parse({
  schemaVersion: DYNAMIC_TABLE_SCHEMA_VERSION,
  rowKey: "id",
  enableRowSelection: false,
  enablePagination: true,
  emptyMessage: "No releases recorded yet.",
  columns: [
    { key: "release", label: "Release" },
    { key: "pullRequest", label: "Pull request", renderType: "custom", width: 130 },
    { key: "changes", label: "Changes" },
    { key: "status", label: "Status", renderType: "badge", width: 150 },
    { key: "time", label: "Time", renderType: "datetime", width: 180 },
  ],
})

export interface ReleasesListRowItem {
  id: string
  title: string
  isActive: boolean
  deployedByLabel: string | null
  prNumber: number | null
  prUrl: string | null
  changes: {
    summary: string
  }
  status: string
  updatedAt: string
}

export interface ReleasesListPanelProps {
  releases: ReleasesListRowItem[]
  onSelectRelease?: (id: string) => void
  error?: string | null
  loading?: boolean
  className?: string
}

/**
 * ReleasesListPanel Block
 *
 * Displays the project's release history table with optional loading and error states.
 */
export const ReleasesListPanel = React.memo<ReleasesListPanelProps>(
  ({ releases, onSelectRelease, error, loading = false, className }) => {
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
        <div className="flex items-center justify-between border-b px-4 py-2.5">
          <div>
            <h1 className="text-base font-semibold">Releases</h1>
            <p className="text-xs text-muted-foreground">
              Pull requests, release impact holds, activations, and reconcilers.
            </p>
          </div>
          {loading && <Icon name="loader-2" className="h-4 w-4 animate-spin text-muted-foreground" />}
        </div>
        <div className="min-h-0 flex-1 overflow-auto p-4">
          <EnhancedDataTable
            data={releases.map((r) => ({
              id: r.id,
              release: r.isActive
                ? `${r.title} · Active${r.deployedByLabel ? ` (${r.deployedByLabel})` : ""}`
                : r.deployedByLabel
                  ? `${r.title} · ${r.deployedByLabel}`
                  : r.title,
              pullRequest:
                r.prNumber !== null
                  ? { label: `PR #${r.prNumber}`, href: r.prUrl ?? "" }
                  : { label: "—", href: "" },
              changes: r.changes.summary,
              status: r.status,
              time: r.updatedAt,
            }))}
            tableSchema={RELEASES_TABLE}
            rowActions={[]}
            handlers={{
              onRowClick: (row) => onSelectRelease?.(String(row.id)),
            }}
          />
        </div>
      </div>
    )
  },
)

ReleasesListPanel.displayName = "ReleasesListPanel"
