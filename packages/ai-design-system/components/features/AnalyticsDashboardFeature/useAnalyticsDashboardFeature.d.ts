/**
 * Hook Contract for AnalyticsDashboardFeature
 *
 * Consuming applications implement this interface. The same feature renders a
 * business's dashboards in two places: the draft an agent is building in a
 * Builder session, and the dashboards of the active release on the Analytics
 * page. The hook decides which, the feature draws both the same way.
 *
 * The selected dashboard's page is designed by the agent as a json-render
 * spec. The consuming application renders it with design-schema's analytics
 * preset and passes the result to the feature as `page`.
 * The design system provides a mock (useAnalyticsDashboardFeature.mock.ts).
 */

export interface AnalyticsDashboardSummary {
  id: string
  title: string
  description?: string
  /** How many panels it has */
  panelCount: number
}

export interface UseAnalyticsDashboardFeatureReturn {
  // State
  /** `draft`: what a Builder session is building, `released`: the active release's */
  mode: "draft" | "released"
  dashboards: AnalyticsDashboardSummary[]
  currentDashboardId: string | null
  isLoading: boolean
  /** A failure loading the dashboards, shown in place of them */
  error: string | null

  // Handlers
  onDashboardChange: (dashboardId: string) => void
  onRefresh: () => void
}

/**
 * Hook for the dashboards list and the selected dashboard.
 * Must be implemented by the consuming application.
 */
export function useAnalyticsDashboardFeature(): UseAnalyticsDashboardFeatureReturn
