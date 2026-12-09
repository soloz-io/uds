import * as React from "react"
import { SectionLayout } from "@/components/blocks/SectionLayout"
import { EmptyState } from "@/components/composites/EmptyState"
import { IconButton } from "@/components/composites/IconButton"
import { InboxList } from "@/components/composites/InboxList"
import { LoadingShimmer } from "@/components/composites/LoadingShimmer"
import { cn } from "@/lib/utils"
import type { UseAnalyticsDashboardFeatureReturn } from "./useAnalyticsDashboardFeature.d"

export interface AnalyticsDashboardFeatureProps extends Partial<UseAnalyticsDashboardFeatureReturn> {
  /** The selected dashboard's page, rendered by the consuming application from the agent's spec */
  page?: React.ReactNode
  className?: string
}

/**
 * AnalyticsDashboardFeature
 *
 * A business's analytics dashboards: the list on one side, the selected
 * dashboard's page on the other. The page is designed by an agent and passed
 * in already rendered. It draws a Builder session's draft and the active
 * release's dashboards the same way; `mode` only labels which. There are no
 * editing controls: dashboards change through the agent that builds them.
 */
export const AnalyticsDashboardFeature = React.memo<AnalyticsDashboardFeatureProps>(
  ({
    mode = "released",
    dashboards = [],
    currentDashboardId = null,
    page,
    isLoading = false,
    error = null,
    onDashboardChange,
    onRefresh,
    className,
  }) => {
    const current = dashboards.find((d) => d.id === currentDashboardId)
    const refresh = onRefresh ? (
      <IconButton icon="refresh-cw" variant="ghost" size="icon" aria-label="Refresh dashboard" onClick={onRefresh} />
    ) : undefined

    const content = error ? (
      <EmptyState title="Dashboards couldn't be loaded" description={error} actionLabel="Try again" onAction={onRefresh} />
    ) : !isLoading && dashboards.length === 0 ? (
      <EmptyState
        title={mode === "draft" ? "No dashboards in this session yet" : "No dashboards released yet"}
        description={
          mode === "draft"
            ? "Ask the agent for a chart or a dashboard. It appears here as it is built."
            : "Dashboards built in a Builder session appear here once their release is active."
        }
        actionLabel="Refresh"
        onAction={onRefresh}
      />
    ) : isLoading && !page ? (
      <LoadingShimmer message="Loading dashboard" className="h-full" />
    ) : (
      <div
        role="region"
        aria-label={current ? current.title : "Dashboard"}
        tabIndex={0}
        className="flex h-full flex-col gap-4 overflow-auto p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {current?.description && <p className="text-sm text-muted-foreground">{current.description}</p>}
        {page}
      </div>
    )

    return (
      <div className={cn("h-full w-full overflow-hidden bg-background", className)}>
        <SectionLayout
          dragHandleColor="border"
          orientation="horizontal"
          resizable={true}
          padded={false}
          className="h-full"
          storageKey={`analytics-dashboard-${mode}`}
          sections={[
            {
              id: "dashboards",
              defaultSize: 22,
              minSize: 15,
              maxSize: 40,
              header: { showSidebarToggle: false, title: mode === "draft" ? "Draft dashboards" : "Dashboards" },
              content: (
                <InboxList
                  items={dashboards.map((d) => ({
                    id: d.id,
                    title: d.title,
                    ...(d.description ? { subtitle: d.description } : {}),
                    badge: `${d.panelCount} ${d.panelCount === 1 ? "panel" : "panels"}`,
                  }))}
                  selectedItemId={currentDashboardId}
                  {...(onDashboardChange ? { onSelectItem: onDashboardChange } : {})}
                  isLoading={isLoading}
                  emptyMessage="No dashboards"
                />
              ),
            },
            {
              id: "dashboard",
              defaultSize: 78,
              header: {
                showSidebarToggle: false,
                title: current ? `${current.title}${mode === "draft" ? " (draft)" : ""}` : mode === "draft" ? "Draft" : "Analytics",
                ...(refresh ? { actions: refresh } : {}),
              },
              content,
            },
          ]}
        />
      </div>
    )
  },
)

AnalyticsDashboardFeature.displayName = "AnalyticsDashboardFeature"
