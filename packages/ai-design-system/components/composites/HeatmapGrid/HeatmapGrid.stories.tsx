import type { Meta, StoryObj } from "@storybook/react"
import { HeatmapGrid } from "./HeatmapGrid"

/**
 * HeatmapGrid Composite
 *
 * A matrix shaded by value, each cell also showing its value as text.
 *
 * ## Accessibility
 * - A table with row and column headers; shading never carries meaning alone
 */
const meta = {
  title: "Composites/HeatmapGrid",
  component: HeatmapGrid,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof HeatmapGrid>

export default meta
type Story = StoryObj<typeof meta>

/** Monthly retention by cohort. */
export const Default: Story = {
  args: {
    rowHeader: "Cohort",
    columns: ["Month 1", "Month 2", "Month 3"],
    valueFormat: { kind: "percent" },
    max: 1,
    ariaLabel: "Monthly retention",
    rows: [
      { label: "Jul 2026", cells: [0.82, 0.71, 0.64] },
      { label: "Aug 2026", cells: [0.79, 0.68, 0.61] },
      { label: "Sep 2026", cells: [0.84, 0.73, null] },
      { label: "Oct 2026", cells: [0.81, null, null] },
    ],
  },
}
