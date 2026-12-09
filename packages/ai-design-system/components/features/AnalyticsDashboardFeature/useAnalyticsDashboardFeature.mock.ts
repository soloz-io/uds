import { useCallback, useState } from "react"
import type { UseAnalyticsDashboardFeatureReturn } from "./useAnalyticsDashboardFeature.d"
import { mockDashboards } from "./AnalyticsDashboardFeature.mocks"

/**
 * Simulates switching dashboards and refreshing: the selected dashboard
 * reloads for a moment. The page itself comes from the consuming application.
 */
export function useAnalyticsDashboardFeatureMock(): UseAnalyticsDashboardFeatureReturn {
  const [currentDashboardId, setCurrentDashboardId] = useState<string | null>(mockDashboards[0]!.id)
  const [isLoading, setIsLoading] = useState(false)

  const load = useCallback(() => {
    setIsLoading(true)
    setTimeout(() => setIsLoading(false), 700)
  }, [])

  const onDashboardChange = useCallback(
    (id: string) => {
      setCurrentDashboardId(id)
      load()
    },
    [load],
  )

  const onRefresh = useCallback(() => load(), [load])

  return {
    mode: "released",
    dashboards: mockDashboards,
    currentDashboardId,
    isLoading,
    error: null,
    onDashboardChange,
    onRefresh,
  }
}
