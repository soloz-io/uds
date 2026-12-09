# AnalyticsDashboardFeature

A business's analytics dashboards, laid out with `SectionLayout`: the dashboard list (`InboxList`) on one side, the selected dashboard's page on the other.

The page is designed by an agent as a json-render spec. The consuming application renders it with design-schema's analytics preset (`AnalyticsPage`) and passes the result as `page`. A page places the dashboard's panels (`ChartPanel`), its controls (`DashboardControl`) and its sections (`DashboardSection`).

The same feature renders two things:
- **`mode: "draft"`**: the dashboards an agent is building in a Builder session, as the workspace changes.
- **`mode: "released"`**: the dashboards of the active release, on the Analytics page.

There are no editing controls: dashboards change through the agent that builds them.

## Props

See `useAnalyticsDashboardFeature.d.ts` (`UseAnalyticsDashboardFeatureReturn`); the feature takes those fields as individual props, plus `page` and `className`.

## Usage

```tsx
<AnalyticsDashboardFeature
  mode="released"
  dashboards={dashboards}
  currentDashboardId={dashboardId}
  page={view ? <AnalyticsPage view={view} onControlChange={setControl} /> : null}
  isLoading={isLoading}
  error={error}
  onDashboardChange={setDashboardId}
  onRefresh={refetch}
/>
```
