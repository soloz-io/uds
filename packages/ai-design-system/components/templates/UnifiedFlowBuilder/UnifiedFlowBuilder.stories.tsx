import type { Meta, StoryObj } from "@storybook/react";
import { UnifiedFlowBuilder } from "./UnifiedFlowBuilder";
import { useUnifiedFlowBuilderMock } from "./useUnifiedFlowBuilder.mock";
import { mockBusinessName, mockErrorStatus, mockGaps, mockLiveStatus, mockOntology, mockPacks, mockStartAt, mockWorkflows } from "./UnifiedFlowBuilder.mocks";

/**
 * UnifiedFlowBuilder Template Stories — the business as a digital twin
 *
 * One fixture business ("Northbean Coffee", a coffee-subscription roastery),
 * authored for this purpose and compiled by the real authoring CLI from
 * waypoint/packages/authoring-sdk/tests/fixtures/digital-twin/ (see the mocks' header). The view is
 * read-only: every change is proposed and approved in the docked chat.
 *
 * ## Chapters
 * 1. **Understand** — the business ontology: object types as containers, their links, and the gaps
 * 2. **Operate** — object type → action → the STS transition it resolves to → the step's pack DAG
 * 3. **Live state** — what is live; this business has no run records, so it is shown as missing
 * 4. **Decide** — decisions, assumptions and constraints on the nodes they concern
 * 5. **Improve** — the agent's proposed change in place, its impact, and the approval it asks for
 *
 * `Default` is chapter 1. Every chapter is walked in `WithStateManagement`, and
 * each is a story with its checks in the Behaviors file.
 *
 * ## Sources
 * - Graphs, inspections and gaps: compiled (`waypoint-authoring graph`, `query`)
 * - Live state: none exists for this business — shown as missing
 * - Chat: SCRIPTED from `waypoint-authoring query` output on the fixture
 *
 * ## Features
 * - NodeEditor draws every level; on the ontology it starts at the business and reveals the rest on demand (‹ ›)
 * - InspectorSheet, docked beside the canvas, shows the selection, or the gaps when nothing is selected
 * - ChatPanel opens from the canvas toolbar's chat button, and by itself when the agent asks for approval
 *
 * ## Accessibility
 * - Container rows are buttons; the selected row is announced as pressed
 * - The chat button is announced as pressed while the chat is open
 * - Proposed changes and gaps carry screen-reader text, not colour alone
 *
 * ## Usage Guidelines
 *
 * ### Do's
 * - Compile the business into laid-out graphs and answer each place with its inspection
 * - Route every change through an approval request the agent raises in the chat
 *
 * ### Don'ts
 * - Don't add editing controls; the twin is read-only
 * - Don't show a fact the compiled business does not hold; show it as missing
 */
const meta = {
  title: "Templates/UnifiedFlowBuilder",
  component: UnifiedFlowBuilder,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof UnifiedFlowBuilder>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Chapter 1, Understand: the first view — the business and the cards one step from it — and every gap in the inspector. */
export const Default: Story = {
  args: {
    businessName: mockBusinessName,
    startAt: mockStartAt,
    ontology: mockOntology,
    workflows: mockWorkflows,
    packs: mockPacks,
    inspection: mockGaps,
    status: mockLiveStatus,
    chatMessages: [],
  },
};

/** No business compiled yet: nothing to draw, inspect or discuss. */
export const Empty: Story = {
  args: {
    businessName: mockBusinessName,
    ontology: { name: mockBusinessName, nodes: [], edges: [] },
    workflows: {},
    packs: {},
    inspection: { title: "Gaps", groups: [] },
    chatMessages: [],
  },
};

/** The latest revision does not compile: the canvas reports why and keeps showing the last valid revision. */
export const Error: Story = {
  args: {
    ...Default.args,
    status: mockErrorStatus,
  },
};

/**
 * Driven by the mock hook, through all five chapters. Start at the business:
 * › on its cards reveals the next column. Follow a gap or a reference in the
 * inspector to reveal the chain to it — e.g. select "Fulfil order" on Order and
 * follow "Implemented by" to its transition, then its step to the pack. Open
 * the chat from the toolbar and send any message to start the agent's
 * (scripted) proposal;
 * approve it and the view waits for compile and release before showing the new
 * revision.
 */
export const WithStateManagement: Story = {
  render: () => {
    const hook = useUnifiedFlowBuilderMock();
    return (
      <UnifiedFlowBuilder
        businessName={hook.businessName}
        startAt={hook.startAt}
        ontology={hook.ontology}
        workflows={hook.workflows}
        packs={hook.packs}
        inspection={hook.inspection}
        status={hook.status}
        onPlaceChange={hook.onPlaceChange}
        chatMessages={hook.chatMessages}
        approvalRequest={hook.approvalRequest}
        isApprovalProcessing={hook.isApprovalProcessing}
        onApprovalApprove={hook.onApprovalApprove}
        onApprovalReject={hook.onApprovalReject}
        onChatSubmit={hook.onChatSubmit}
      />
    );
  },
};
