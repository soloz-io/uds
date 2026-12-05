import type { Meta, StoryObj } from "@storybook/react"
import * as React from "react"
import { expect, fn, userEvent, within } from "@storybook/test"
import { ReleasesFeature } from "./ReleasesFeature"
import { makeMockReleaseDetail, mockReleaseDetailsById, mockReleasesTableRows } from "./ReleasesFeature.mocks"

const meta = {
  title: "Features/ReleasesFeature/Behaviors",
  component: ReleasesFeature,
  parameters: {
    layout: "fullscreen",
  },
  render: (args) => (
    <div className="h-screen w-full">
      <ReleasesFeature {...args} />
    </div>
  ),
} satisfies Meta<typeof ReleasesFeature>

export default meta
type Story = StoryObj<typeof meta>

export const ListRowSelection: Story = {
  args: {
    releases: mockReleasesTableRows,
    onSelectRelease: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const rowText = await canvas.findByText(/v1\.4\.0/)
    await userEvent.click(rowText)
    await expect(args.onSelectRelease).toHaveBeenCalledWith("pr:14")
  },
}

export const StatusRejected: Story = {
  args: {
    releases: [mockReleaseDetailsById["rejected:apr_11"]],
    selectedRelease: mockReleaseDetailsById["rejected:apr_11"],
  },
}

export const StatusClosed: Story = {
  args: {
    releases: [],
    selectedRelease: makeMockReleaseDetail({
      id: "pr:10",
      title: "Experimental pricing tier",
      version: null,
      digest: null,
      prNumber: 10,
      deployedBy: null,
      deployedByLabel: null,
      commitSha: null,
      status: "Closed",
      milestones: [
        { id: "published", label: "Published", status: "completed", detail: "PR #10" },
        { id: "checks", label: "Checks", status: "completed" },
        { id: "impact", label: "Impact", status: "upcoming" },
        { id: "deploy", label: "Deploy", status: "upcoming" },
        { id: "activation", label: "Activation", status: "upcoming" },
        { id: "reconciled", label: "Reconciled", status: "upcoming" },
      ],
      reconcilers: [],
    }),
  },
}

export const StatusFailed: Story = {
  args: {
    releases: [],
    onOpenLive: fn(),
    onOpenChat: fn(),
    selectedRelease: makeMockReleaseDetail({
      id: "pr:16",
      title: "v1.4.1",
      version: "v1.4.1",
      status: "Failed",
      statusDetail: "Validate: Unknown actor role on transition approveExpense",
      milestones: [
        { id: "published", label: "Published", status: "completed", detail: "PR #16" },
        { id: "checks", label: "Checks", status: "completed", detail: "2/2 passed" },
        { id: "impact", label: "Impact", status: "completed", detail: "No hold" },
        { id: "deploy", label: "Deploy", status: "completed", detail: "Waypoint" },
        { id: "activation", label: "Activation", status: "failed", detail: "Failed at Validate" },
        { id: "reconciled", label: "Reconciled", status: "upcoming" },
      ],
      attentionItems: [
        {
          id: "attn-failed",
          title: "Activation failed at Validate",
          description: "Unknown actor role on transition approveExpense",
          waitingOn: "releaser",
          actions: [
            { kind: "live", label: "Live status" },
            { kind: "chat", label: "Open chat" },
          ],
        },
      ],
    }),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole("button", { name: "Live status" }))
    await expect(args.onOpenLive).toHaveBeenCalled()
    await userEvent.click(await canvas.findByRole("button", { name: "Open chat" }))
    await expect(args.onOpenChat).toHaveBeenCalled()
  },
}

export const StatusActive: Story = {
  args: {
    releases: [mockReleaseDetailsById["pr:14"]],
    selectedRelease: mockReleaseDetailsById["pr:14"],
    onSelectRelease: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole("tab", { name: "Changes" }))
    expect(await canvas.findByText("finance_reviewer")).toBeInTheDocument()
    await userEvent.click(await canvas.findByRole("tab", { name: "Log" }))
    expect(await canvas.findByText(/Release log/)).toBeInTheDocument()
    await userEvent.click(await canvas.findByRole("link", { name: "Releases" }))
    await expect(args.onSelectRelease).toHaveBeenCalledWith(null)
  },
}

export const StatusSuperseded: Story = {
  args: {
    releases: [mockReleaseDetailsById["pr:12"]],
    selectedRelease: mockReleaseDetailsById["pr:12"],
  },
}

export const StatusActivating: Story = {
  args: {
    releases: [],
    selectedRelease: makeMockReleaseDetail({
      id: "pr:17",
      title: "v1.5.0",
      version: "v1.5.0",
      status: "Activating",
      milestones: [
        { id: "published", label: "Published", status: "completed", detail: "PR #17" },
        { id: "checks", label: "Checks", status: "completed", detail: "2/2 passed" },
        { id: "impact", label: "Impact", status: "completed", detail: "No hold" },
        { id: "deploy", label: "Deploy", status: "completed", detail: "Waypoint" },
        { id: "activation", label: "Activation", status: "active", detail: "v1.5.0" },
        { id: "reconciled", label: "Reconciled", status: "upcoming" },
      ],
      inProgressItems: [
        { id: "prog-act", title: "Activating v1.5.0", description: "Activation workflow is running." },
        { id: "prog-rec-id", title: "Identity reconciler failing", description: "Attempts: 2 · Authorizer unavailable · Next retry: 2026-12-05T10:20:00Z" },
      ],
    }),
  },
}

export const StatusMerged: Story = {
  args: {
    releases: [],
    selectedRelease: makeMockReleaseDetail({
      id: "pr:18",
      title: "Update SLA window",
      version: null,
      digest: null,
      prNumber: 18,
      status: "Merged",
      statusDetail: "Awaiting release record on main",
      milestones: [
        { id: "published", label: "Published", status: "completed", detail: "PR #18" },
        { id: "checks", label: "Checks", status: "completed", detail: "2/2 passed" },
        { id: "impact", label: "Impact", status: "completed", detail: "No hold" },
        { id: "deploy", label: "Deploy", status: "completed", detail: "Waypoint" },
        { id: "activation", label: "Activation", status: "upcoming" },
        { id: "reconciled", label: "Reconciled", status: "upcoming" },
      ],
      reconcilers: [],
    }),
  },
}

export const StatusChecksFailed: Story = {
  args: {
    releases: [],
    selectedRelease: makeMockReleaseDetail({
      id: "pr:19",
      title: "Add invalid transition",
      version: null,
      digest: null,
      prNumber: 19,
      deployedBy: null,
      deployedByLabel: null,
      commitSha: null,
      status: "Checks failed",
      statusDetail: "check: failure",
      milestones: [
        { id: "published", label: "Published", status: "completed", detail: "PR #19" },
        { id: "checks", label: "Checks", status: "failed", detail: "Check failed" },
        { id: "impact", label: "Impact", status: "upcoming" },
        { id: "deploy", label: "Deploy", status: "upcoming" },
        { id: "activation", label: "Activation", status: "upcoming" },
        { id: "reconciled", label: "Reconciled", status: "upcoming" },
      ],
      attentionItems: [
        {
          id: "attn-cf",
          title: "Required checks failed",
          description: "check: failure",
          waitingOn: "publisher",
          actions: [
            { kind: "pr", label: "Open pull request", url: "https://github.com/acme/oranger-business/pull/19" },
            { kind: "chat", label: "Open chat" },
          ],
        },
      ],
      reconcilers: [],
    }),
  },
}

export const StatusHeld: Story = {
  args: {
    releases: [mockReleaseDetailsById["pr:15"]],
    selectedRelease: mockReleaseDetailsById["pr:15"],
  },
}

export const StatusReadyToDeploy: Story = {
  args: {
    releases: [],
    selectedRelease: makeMockReleaseDetail({
      id: "pr:20",
      title: "Add receipt scan requirement",
      version: null,
      digest: null,
      prNumber: 20,
      deployedBy: null,
      deployedByLabel: null,
      commitSha: null,
      status: "Ready to deploy",
      milestones: [
        { id: "published", label: "Published", status: "completed", detail: "PR #20" },
        { id: "checks", label: "Checks", status: "completed", detail: "2/2 passed" },
        { id: "impact", label: "Impact", status: "completed", detail: "No hold" },
        { id: "deploy", label: "Deploy", status: "waiting", detail: "Ready" },
        { id: "activation", label: "Activation", status: "upcoming" },
        { id: "reconciled", label: "Reconciled", status: "upcoming" },
      ],
      attentionItems: [
        {
          id: "attn-rtd",
          title: "Ready to deploy",
          description: "Both checks passed on PR #20; waiting on releaser to deploy in chat.",
          waitingOn: "releaser",
          actions: [
            { kind: "chat", label: "Open chat" },
            { kind: "pr", label: "Open pull request", url: "https://github.com/acme/oranger-business/pull/20" },
          ],
        },
      ],
      approvals: [
        {
          id: "apr_dep_void",
          action: "deploy",
          status: "void",
          voidReason: "Void: pull request head moved from 1111111 to c0ffee1",
          requiredRelation: "releaser",
          requestedByPack: "business-builders",
          sessionId: "sess_1",
          requestedAt: "2026-12-05T10:08:00Z",
          answeredBy: "alex@acme.dev",
          answeredAt: "2026-12-05T10:09:00Z",
          usedAt: null,
          failureReason: null,
          treeHash: null,
          prNumber: 20,
          headSha: "1111111",
          planId: "1111111",
        },
      ],
      reconcilers: [],
    }),
  },
}

export const StatusChecksRunning: Story = {
  args: {
    releases: [],
    selectedRelease: makeMockReleaseDetail({
      id: "pr:21",
      title: "Add weekend cutoff",
      version: null,
      digest: null,
      prNumber: 21,
      deployedBy: null,
      deployedByLabel: null,
      commitSha: null,
      status: "Checks running",
      milestones: [
        { id: "published", label: "Published", status: "completed", detail: "PR #21" },
        { id: "checks", label: "Checks", status: "active", detail: "Running" },
        { id: "impact", label: "Impact", status: "upcoming" },
        { id: "deploy", label: "Deploy", status: "upcoming" },
        { id: "activation", label: "Activation", status: "upcoming" },
        { id: "reconciled", label: "Reconciled", status: "upcoming" },
      ],
      inProgressItems: [
        { id: "prog-cr", title: "Checks running", description: "Awaiting check and waypoint/release-impact for current head." },
      ],
      reconcilers: [],
    }),
  },
}
