import type { Meta, StoryObj } from "@storybook/react"
import { DashboardSection } from "./DashboardSection"

/**
 * DashboardSection Composite
 *
 * A titled group on a dashboard page.
 *
 * ## Accessibility
 * - A `section` labelled by its heading
 */
const meta = {
  title: "Composites/DashboardSection",
  component: DashboardSection,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof DashboardSection>

export default meta
type Story = StoryObj<typeof meta>

/** A heading, a description and content. */
export const Default: Story = {
  args: {
    title: "Revenue",
    description: "What subscriptions earn, for the period and channel above.",
    children: <div className="rounded-md border border-dashed border-border p-8 text-sm text-muted-foreground">Panels</div>,
  },
}

/** No description. */
export const TitleOnly: Story = {
  args: {
    title: "Customers",
    children: <div className="rounded-md border border-dashed border-border p-8 text-sm text-muted-foreground">Panels</div>,
  },
}
