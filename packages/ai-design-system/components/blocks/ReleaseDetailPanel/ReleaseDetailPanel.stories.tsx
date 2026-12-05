import type { Meta, StoryObj } from "@storybook/react"
import { fn } from "@storybook/test"
import { ReleaseDetailPanel } from "./ReleaseDetailPanel"

const meta = {
  title: "Blocks/ReleaseDetailPanel",
  component: ReleaseDetailPanel,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ReleaseDetailPanel>

export default meta
type Story = StoryObj<typeof meta>

export const Active: Story = {
  args: {
    onBack: fn(),
    onOpenChat: fn(),
    onOpenLive: fn(),
    onOpenPullRequest: fn(),
    release: {
      id: "pr:14",
      title: "v1.4.0",
      version: "v1.4.0",
      digest: "sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
      deployedByLabel: "Deployed from Waypoint (alex@acme.dev)",
      prNumber: 14,
      prUrl: "https://github.com/acme/oranger-business/pull/14",
      headSha: "c0ffee1234567",
      commitSha: "deadbeef12345",
      changes: { summary: "2 roles · 1 action · 1 window" },
      status: "Active",
      statusDetail: null,
      updatedAt: "2026-12-05T10:30:00Z",
      changesUrl: "https://github.com/acme/oranger-business/compare/beef000111222...deadbeef12345",
      milestones: [
        { id: "published", label: "Published", status: "completed", detail: "PR #14" },
        { id: "checks", label: "Checks", status: "completed", detail: "2/2 passed" },
        { id: "impact", label: "Impact", status: "completed", detail: "No hold" },
        { id: "deploy", label: "Deploy", status: "completed", detail: "Waypoint" },
        { id: "activation", label: "Activation", status: "completed", detail: "v1.4.0" },
        { id: "reconciled", label: "Reconciled", status: "completed", detail: "Converged" },
      ],
      attentionItems: [],
      inProgressItems: [],
      approvals: [],
      planRows: [
        { id: "role-1", kind: "Actor role", name: "finance_reviewer", operation: "create", detail: "Create role" },
      ],
      log: [
        { id: "l1", title: "Publish requested", description: "2026-12-05T10:00:00Z", status: "completed" },
      ],
      impact: {
        holdRequired: false,
        confirmedAt: null,
        confirmedBy: null,
        affectedExperiments: [],
        strandedRuns: [],
      },
      reconcilers: [
        { reconciler: "identity", status: "converged", condition: null, attempts: 1, nextAttemptAt: null },
      ],
    },
  },
}
