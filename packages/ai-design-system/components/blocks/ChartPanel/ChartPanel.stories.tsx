import type { Meta, StoryObj } from "@storybook/react"
import { ChartPanel } from "./ChartPanel"

/**
 * ChartPanel Block
 *
 * One panel of a dashboard: a stat, series chart, table, heatmap or funnel.
 * It is loading, ready, or unavailable with its reason, and may carry
 * footnotes. It fills the width of whatever places it.
 *
 * ## Accessibility
 * - A loading panel sets `aria-busy`; an unavailable panel announces its reason as a status
 */
const meta = {
  title: "Blocks/ChartPanel",
  component: ChartPanel,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-xl"><Story /></div>],
} satisfies Meta<typeof ChartPanel>

export default meta
type Story = StoryObj<typeof meta>

/** A series chart with its provenance. */
export const Default: Story = {
  args: {
    title: "Revenue by week",
    description: "Sum of order totals.",
    footnotes: ["Release 1.0.42", "Build 1048576"],
    state: {
      kind: "ready",
      visual: {
        kind: "line",
        xKey: "week",
        xType: "date",
        series: [{ key: "revenue", label: "Revenue" }],
        valueFormat: { kind: "currency", code: "USD" },
        data: [
          { week: "2026-09-07", revenue: 4230 },
          { week: "2026-09-14", revenue: 4460 },
          { week: "2026-09-21", revenue: 4735 },
          { week: "2026-09-28", revenue: 4695 },
        ],
      },
    },
  },
}

/** A single value. */
export const Stat: Story = {
  args: { title: "Revenue", state: { kind: "ready", visual: { kind: "stat", value: 48210.5, valueFormat: { kind: "currency", code: "USD" } } } },
}

/** Waiting for its data. */
export const Loading: Story = {
  args: { title: "Revenue", state: { kind: "loading" } },
}

/** Not drawn, with the reason in its place. */
export const Unavailable: Story = {
  args: { title: "Refund rate", state: { kind: "unavailable", reason: "Available after release: metric-refund-rate isn't in the active release yet." } },
}

/** A retention heatmap. */
export const Heatmap: Story = {
  args: {
    title: "Monthly retention",
    state: {
      kind: "ready",
      visual: {
        kind: "heatmap",
        rowHeader: "Cohort",
        columns: ["Month 1", "Month 2"],
        valueFormat: { kind: "percent" },
        max: 1,
        rows: [
          { label: "Sep 2026", cells: [0.84, 0.73] },
          { label: "Oct 2026", cells: [0.81, null] },
        ],
      },
    },
  },
}

/** A funnel. */
export const Funnel: Story = {
  args: {
    title: "Subscription funnel",
    state: {
      kind: "ready",
      visual: { kind: "funnel", valueFormat: { kind: "number" }, steps: [{ label: "Subscribed", value: 1200 }, { label: "First order", value: 1030 }, { label: "Second order", value: 742 }] },
    },
  },
}

/** A table. */
export const TableVisual: Story = {
  args: {
    title: "Orders by channel",
    state: {
      kind: "ready",
      visual: {
        kind: "table",
        columns: [
          { key: "channel", label: "Channel" },
          { key: "orders", label: "Orders", valueFormat: { kind: "number" } },
        ],
        rows: [
          { channel: "Web", orders: 412 },
          { channel: "App", orders: 268 },
        ],
      },
    },
  },
}
