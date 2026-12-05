import * as React from "react"
import { ReleaseDetailPanel } from "@/components/blocks/ReleaseDetailPanel"
import { ReleasesListPanel } from "@/components/blocks/ReleasesListPanel"
import type { ReleasesFeatureProps } from "./useReleasesFeature.d"

export const ReleasesFeature = React.memo<ReleasesFeatureProps>(
  ({
    releases,
    selectedRelease,
    onSelectRelease,
    onOpenPullRequest,
    onOpenChat,
    onOpenLive,
    error,
    loading = false,
    className,
  }) => {
    if (selectedRelease) {
      return (
        <ReleaseDetailPanel
          release={selectedRelease}
          onBack={() => onSelectRelease?.(null)}
          onOpenPullRequest={onOpenPullRequest}
          onOpenChat={onOpenChat}
          onOpenLive={onOpenLive}
          error={error}
          className={className}
        />
      )
    }

    return (
      <ReleasesListPanel
        releases={releases}
        onSelectRelease={(id) => onSelectRelease?.(id)}
        error={error}
        loading={loading}
        className={className}
      />
    )
  },
)

ReleasesFeature.displayName = "ReleasesFeature"
