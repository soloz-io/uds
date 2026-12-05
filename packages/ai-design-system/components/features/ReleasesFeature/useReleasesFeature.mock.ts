import * as React from "react"
import { mockReleaseDetailsById, mockReleasesTableRows } from "./ReleasesFeature.mocks"
import type { UseReleasesFeatureReturn } from "./useReleasesFeature.d"

export function useReleasesFeatureMock(
  overrides?: Partial<UseReleasesFeatureReturn>,
): UseReleasesFeatureReturn {
  const [selectedId, setSelectedId] = React.useState<string | null>(
    overrides?.selectedReleaseId ?? null,
  )

  const selectedRelease = selectedId ? mockReleaseDetailsById[selectedId] ?? null : null

  return {
    releases: mockReleasesTableRows,
    selectedReleaseId: selectedId,
    selectedRelease,
    onSelectRelease: (id) => setSelectedId(id),
    onOpenPullRequest: (url) => {
      if (typeof window !== "undefined") window.open(url, "_blank", "noopener,noreferrer")
    },
    onOpenChat: () => {},
    onOpenLive: () => {},
    ...overrides,
  }
}
