import type { Meta, StoryObj } from "@storybook/react"
import * as React from "react"
import { EvalDashboardFeature } from "./EvalDashboardFeature"
import { evalAgentMessages, evalDashboardFeatureStateMock, improvementChat, workflowMockNodes, workflowMockEdges } from "./EvalDashboardFeature.mocks"
import { useEvalDashboardFeatureMock } from "./useEvalDashboardFeature.mock"
import { NodeEditor } from "@/components/features/NodeEditor"
import { ChatPanel } from "@/components/features/ChatPanel"
import { PageLayout } from "@/components/features/PageLayout"

/** The feature in the app's layout, with its chat in the layout's agent panel, as an app hosts it. */
function InLayout({ chat, children }: { chat: React.ReactNode; children: (openAgent: () => void) => React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  return (
    <PageLayout
      className="h-[100dvh]"
      header={{ title: "Evals", showSidebarToggle: false }}
      agentPanel={{ content: chat, open, onOpenChange: setOpen, label: open ? "Hide the eval agent" : "Ask the eval agent" }}
    >
      {children(() => setOpen(true))}
    </PageLayout>
  )
}

const workflowMock = (
  <NodeEditor nodes={workflowMockNodes} edges={workflowMockEdges} showMinimap={false} interactive={false} />
)

const meta = {
  title: "Features/EvalDashboardFeature",
  component: EvalDashboardFeature,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  render: (args) => (
    <div className="h-screen w-full">
      <EvalDashboardFeature {...args} />
    </div>
  )
} satisfies Meta<typeof EvalDashboardFeature>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    ...evalDashboardFeatureStateMock,
    workflowContent: workflowMock,
  },
}

/**
 * The proposal played (ADR-063 §7, §8): grading; your review (label a grade
 * with "Label this verdict", then Finish review); the improver proposing
 * changes for each target pack (Improvement view, one chip per pack); you
 * approve or reject each, and can change a decision any time. "Start
 * experiment N" runs all golden evals on the pull request holding the approved
 * group; it is enabled only for a group no earlier experiment ran on.
 * Experiments appear in the bar; click one to see its changes and steps under
 * the bar: green when the pull request scores higher than main, red when
 * lower, grey when equal; the pack's top scorer carries the badge. The
 * judge's #1 alone lowers the score; approve #2 and start
 * experiment 2. Passing pull requests link to GitHub to review and merge. Open
 * the chat (the speech bubble in the header) to follow the improver; ▶ plays it again.
 */
const noop = () => {}

export const WithStateManagement: Story = {
  render: () => {
    const state = useEvalDashboardFeatureMock()
    const chat = improvementChat(state.data?.improvement)
    return (
      <InLayout chat={<ChatPanel messages={chat.messages} tasks={chat.tasks} onSubmit={noop} />}>
        {(openAgent) => <EvalDashboardFeature {...state} workflowContent={workflowMock} onOpenAgent={openAgent} className="h-full" />}
      </InLayout>
    )
  },
}

/** The eval agent's chat in the layout's agent panel: the header's chat button, "Ask why" on a graded row and "Ask about this turn" open it. */
export const WithEvalAgent: Story = {
  render: () => {
    const state = useEvalDashboardFeatureMock()
    return (
      <InLayout chat={<ChatPanel messages={evalAgentMessages} onSubmit={noop} />}>
        {(openAgent) => <EvalDashboardFeature {...state} workflowContent={workflowMock} onOpenAgent={openAgent} className="h-full" />}
      </InLayout>
    )
  },
}

/**
 * The same run for an app not connected to GitHub: once the improver proposes
 * changes, the page asks to connect GitHub (Settings → Connections): proposals
 * can be decided, but no experiment can start, because the approved group is
 * committed to a pull request and built from that commit.
 */
export const WithoutGitConnection: Story = {
  render: () => {
    const state = useEvalDashboardFeatureMock({ gitConnected: false })
    const chat = improvementChat(state.data?.improvement)
    return (
      <InLayout chat={<ChatPanel messages={chat.messages} tasks={chat.tasks} onSubmit={noop} />}>
        {(openAgent) => <EvalDashboardFeature {...state} workflowContent={workflowMock} onOpenAgent={openAgent} className="h-full" />}
      </InLayout>
    )
  },
}
