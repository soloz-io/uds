import type { Meta, StoryObj } from "@storybook/react"
import { fn } from "@storybook/test"
import { ReleasesListPanel } from "./ReleasesListPanel"

const meta = {
  title: "Blocks/ReleasesListPanel",
  component: ReleasesListPanel,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ReleasesListPanel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    onSelectRelease: fn(),
    releases: [
      {
        id: "pr:14",
        title: "v1.4.0",
        isActive: true,
        deployedByLabel: "Deployed from Waypoint (alex@acme.dev)",
        prNumber: 14,
        prUrl: "https://github.com/acme/oranger-business/pull/14",
        changes: { summary: "2 roles · 1 action · 1 window" },
        status: "Active",
        updatedAt: "2026-12-05T10:30:00Z",
      },
      {
        id: "pr:15",
        title: "Update approval policy",
        isActive: false,
        deployedByLabel: null,
        prNumber: 15,
        prUrl: "https://github.com/acme/oranger-business/pull/15",
        changes: { summary: "1 action" },
        status: "Held",
        updatedAt: "2026-12-05T11:00:00Z",
      },
    ],
  },
}

export const Empty: Story = {
  args: {
    releases: [],
  },
}
