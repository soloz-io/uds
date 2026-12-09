import type { Meta, StoryObj } from "@storybook/react"
import { expect, fn, userEvent, within } from "@storybook/test"
import { DashboardControl } from "./DashboardControl"

/**
 * DashboardControl Composite
 *
 * One setting a person viewing a dashboard changes: a labelled dropdown, or a
 * segmented choice when every option should be visible.
 *
 * ## Accessibility
 * - The control is labelled by its visible label
 * - The segmented choice is a single-select toggle group, operable by keyboard
 */
const meta = {
  title: "Composites/DashboardControl",
  component: DashboardControl,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: { onValueChange: fn() },
} satisfies Meta<typeof DashboardControl>

export default meta
type Story = StoryObj<typeof meta>

/** A period, as a dropdown. */
export const Default: Story = {
  args: {
    label: "Period",
    variant: "select",
    value: "90d",
    options: [
      { id: "30d", label: "Last 30 days" },
      { id: "90d", label: "Last 90 days" },
      { id: "12m", label: "Last 12 months" },
    ],
  },
}

/** A grouping, every option visible. */
export const Segmented: Story = {
  args: {
    label: "Group by",
    variant: "segmented",
    value: "week",
    options: [
      { id: "day", label: "Day" },
      { id: "week", label: "Week" },
      { id: "month", label: "Month" },
    ],
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("radio", { name: "Month" }))
    await expect(args.onValueChange).toHaveBeenCalledWith("month")
  },
}
