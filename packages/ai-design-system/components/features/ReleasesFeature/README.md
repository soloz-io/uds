# ReleasesFeature

Displays a project's release history table and in-place release details (milestones, attention items, approvals, release plan changes, and chronological release log). It holds no release action controls; actions navigate to GitHub, chat, or the live view.

## Props

See `useReleasesFeature.d.ts` (`ReleasesFeatureProps`).

## Usage

```tsx
<ReleasesFeature
  releases={releases}
  selectedRelease={selectedRelease}
  selectedReleaseId={selectedReleaseId}
  onSelectRelease={setSelectedReleaseId}
  onOpenChat={() => navigate('/apps/app-1/builder')}
  onOpenLive={() => navigate('/apps/app-1/builder/live')}
/>
```
