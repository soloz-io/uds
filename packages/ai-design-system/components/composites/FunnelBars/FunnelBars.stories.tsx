import type { Meta, StoryObj } from "@storybook/react"
import { FunnelBars } from "./FunnelBars"

/**
 * FunnelBars Composite
 *
 * Ordered steps sized by their share of the first, with each step's
 * conversion from the one before.
 *
 * ## Accessibility
 * - An ordered list; each bar carries its share as an accessible label
 */
const meta = {
  title: "Composites/FunnelBars",
  component: FunnelBars,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof FunnelBars>

export default meta
type Story = StoryObj<typeof meta>

/** From subscription to second order. */
export const Default: Story = {
  args: {
    ariaLabel: "Subscription funnel",
    valueFormat: { kind: "number" },
    steps: [
      { label: "Subscribed", value: 1200 },
      { label: "First order", value: 1030 },
      { label: "Second order", value: 742 },
    ],
  },
}
