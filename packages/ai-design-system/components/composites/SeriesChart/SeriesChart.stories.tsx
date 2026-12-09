import type { Meta, StoryObj } from "@storybook/react"
import { SeriesChart } from "./SeriesChart"

/**
 * SeriesChart Composite
 *
 * One or more series over a shared horizontal axis, as lines, areas, bars or
 * stacked bars. Series colours come from the chart tokens; values read through
 * one formatter in the axis and tooltip.
 *
 * ## Accessibility
 * - The chart is an image with an accessible label (`ariaLabel`)
 * - Values are shown in the tooltip as text
 */
const meta = {
  title: "Composites/SeriesChart",
  component: SeriesChart,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof SeriesChart>

export default meta
type Story = StoryObj<typeof meta>

const weekly = [
  { week: "2026-09-07", web: 2810, app: 1420 },
  { week: "2026-09-14", web: 2950, app: 1510 },
  { week: "2026-09-21", web: 3105, app: 1630 },
  { week: "2026-09-28", web: 2990, app: 1705 },
  { week: "2026-10-05", web: 3240, app: 1810 },
  { week: "2026-10-12", web: 3380, app: 1890 },
]
const series = [
  { key: "web", label: "Web" },
  { key: "app", label: "App" },
]

/** Lines: revenue by week and channel. */
export const Default: Story = {
  args: { kind: "line", data: weekly, xKey: "week", xType: "date", series, valueFormat: { kind: "currency", code: "USD" }, ariaLabel: "Revenue by week", className: "h-72" },
}

/** Areas. */
export const Area: Story = {
  args: { ...Default.args!, kind: "area" } as Story["args"],
}

/** Stacked bars. */
export const StackedBar: Story = {
  args: { ...Default.args!, kind: "stacked_bar" } as Story["args"],
}

/** Bars over categories, one series. */
export const BarByCategory: Story = {
  args: {
    kind: "bar",
    data: [
      { channel: "Web", orders: 412 },
      { channel: "App", orders: 268 },
      { channel: "Retail", orders: 97 },
    ],
    xKey: "channel",
    xType: "category",
    series: [{ key: "orders", label: "Orders" }],
    valueFormat: { kind: "number" },
    ariaLabel: "Orders by channel",
    className: "h-72",
  },
}
