/**
 * Mock data for AnalyticsDashboardFeature stories and tests
 *
 * The dashboards of the Northbean Coffee analytics fixture
 * (waypoint/packages/authoring-sdk/tests/fixtures/analytics/analytics.ts):
 * subscription revenue (metric-mrr), churn as monthly retention (metric-churn)
 * and subscription lifetime (metric-skips). Values are illustrative. The
 * stories place these panels on a page the way an agent's design would.
 *
 * Imported by:
 * - AnalyticsDashboardFeature.stories.tsx
 * - AnalyticsDashboardFeature.behaviors.stories.tsx
 * - useAnalyticsDashboardFeature.mock.ts
 */

import type { ChartPanelProps } from "@/components/blocks/ChartPanel"
import type { AnalyticsDashboardSummary } from "./useAnalyticsDashboardFeature.d"

/** A panel as a page places it: its id, and what its ChartPanel draws. */
export type MockPanel = ChartPanelProps & { id: string }

const footnotes = ["Release 1.0.42", "Build 1048576", "Late events left out: order.placed 3"]

export const mockDashboards: AnalyticsDashboardSummary[] = [
  { id: "subscriptions", title: "Subscriptions", description: "Subscription revenue, churn and lifetime.", panelCount: 4 },
  { id: "orders", title: "Orders", description: "Orders by channel.", panelCount: 1 },
]

export const mockSubscriptionPanels: MockPanel[] = [
  {
    id: "revenue-total",
    title: "Revenue",
    state: { kind: "ready", visual: { kind: "stat", value: 48210.5, valueFormat: { kind: "currency", code: "USD" } } },
    footnotes,
  },
  {
    id: "revenue-weekly",
    title: "Revenue over time",
    description: "Sum of order totals, by subscription cadence.",
    state: {
      kind: "ready",
      visual: {
        kind: "stacked_bar",
        xKey: "week",
        xType: "date",
        series: [
          { key: "s0", label: "Weekly" },
          { key: "s1", label: "Monthly" },
        ],
        valueFormat: { kind: "currency", code: "USD" },
        data: [
          { week: "2026-09-07", s0: 2810, s1: 1420 },
          { week: "2026-09-14", s0: 2950, s1: 1510 },
          { week: "2026-09-21", s0: 3105, s1: 1630 },
          { week: "2026-09-28", s0: 2990, s1: 1705 },
          { week: "2026-10-05", s0: 3240, s1: 1810 },
          { week: "2026-10-12", s0: 3380, s1: 1890 },
        ],
      },
    },
    footnotes,
  },
  {
    id: "lifetime",
    title: "Subscription lifetime",
    description: "Average time from start to cancellation.",
    state: { kind: "ready", visual: { kind: "stat", value: 3_888_000, valueFormat: { kind: "duration" } } },
    footnotes,
  },
  {
    id: "retention",
    title: "Monthly retention",
    description: "Share of each month's new customers ordering again in later months.",
    state: {
      kind: "ready",
      visual: {
        kind: "heatmap",
        rowHeader: "Cohort",
        columns: ["Month 1", "Month 2", "Month 3"],
        valueFormat: { kind: "percent" },
        max: 1,
        rows: [
          { label: "Jul 2026", cells: [0.82, 0.71, 0.64] },
          { label: "Aug 2026", cells: [0.79, 0.68, 0.61] },
          { label: "Sep 2026", cells: [0.84, 0.73, null] },
          { label: "Oct 2026", cells: [0.81, null, null] },
        ],
      },
    },
    footnotes: ["Release 1.0.42", "Build 1048576", "No late events left out"],
  },
]

/** A draft panel naming a metric the active release doesn't define yet. */
export const mockDraftPanels: MockPanel[] = [
  ...mockSubscriptionPanels.slice(0, 2),
  { id: "refunds", title: "Refund rate", state: { kind: "unavailable", reason: "Available after release: metric-refund-rate isn't in the active release yet." } },
]

export const mockLoadingPanels: MockPanel[] = mockSubscriptionPanels.map((p) => ({ ...p, state: { kind: "loading" } }))

export const mockOrdersPanels: MockPanel[] = [
  {
    id: "orders-by-channel",
    title: "Orders by channel",
    state: {
      kind: "ready",
      visual: {
        kind: "bar",
        xKey: "channel",
        xType: "category",
        series: [{ key: "orders", label: "Orders" }],
        valueFormat: { kind: "number" },
        data: [
          { channel: "Web", orders: 412 },
          { channel: "App", orders: 268 },
          { channel: "Retail", orders: 97 },
        ],
      },
    },
    footnotes: ["Release 1.0.42", "Build 1048576", "No late events left out"],
  },
]

export const mockLoadError = "Analytics serving is unavailable. Try again in a moment."
