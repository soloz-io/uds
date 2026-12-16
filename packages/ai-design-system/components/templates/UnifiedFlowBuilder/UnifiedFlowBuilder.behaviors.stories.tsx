import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, waitFor, within } from "@storybook/test";
import { UnifiedFlowBuilder } from "./UnifiedFlowBuilder";
import {
  mockApprovalRequest,
  mockBusinessName,
  mockConversation,
  mockGaps,
  mockInspections,
  mockLiveStatus,
  mockOntology,
  mockPacks,
  mockProposalStatus,
  mockProposedInspections,
  mockProposedOntology,
  mockProposedWorkflows,
  mockStartAt,
  mockWorkflows,
} from "./UnifiedFlowBuilder.mocks";

const meta = {
  title: "Templates/UnifiedFlowBuilder/Behaviors",
  component: UnifiedFlowBuilder,
  tags: ["test"],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof UnifiedFlowBuilder>;

export default meta;
type Story = StoryObj<typeof meta>;

const ONTOLOGY = { level: { kind: "ontology" as const } };
const FULFILMENT = { level: { kind: "workflow" as const, id: "order-fulfilment" } };
const PACK = { level: { kind: "pack" as const, id: "PACK-001" } };
const ORDER = { ...ONTOLOGY, nodeId: "objects-5", rowId: "com.northbean.order" };
const FULFIL = { ...ORDER, rowId: "com.northbean.fulfil-order" };
const GIFT = { ...ONTOLOGY, nodeId: "objects-4", rowId: "com.northbean.gift-subscription" };

const base = {
  businessName: mockBusinessName,
  startAt: mockStartAt,
  ontology: mockOntology,
  workflows: mockWorkflows,
  packs: mockPacks,
  inspection: mockGaps,
  status: mockLiveStatus,
  chatMessages: [],
};

/** Labels of controls that change the business. None may exist outside the chat's approval request. */
const EDITING = /^(save|undo|redo|keep|keep all|undo all|delete|remove|add|add new|new|edit|deploy|publish|create|\+)$/i;

/** The breadcrumbs with a label. */
const crumbs = (canvasElement: HTMLElement, label: string) => within(canvasElement).findAllByText(label, { selector: "nav *" });

/** Chapter 2, Operate: Order → "Fulfil order" → the transition it resolves to, with its lifecycle and the pack it delegates to. */
export const ChapterOperate: Story = {
  name: "Chapter: Operate",
  args: {
    ...base,
    initialTrail: [ONTOLOGY, ORDER, FULFIL, FULFILMENT, { ...FULFILMENT, nodeId: "pack" }],
    inspection: mockInspections["workflow:order-fulfilment|pack|"],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const label of [mockBusinessName, "Order", "Order Fulfilment"]) await expect((await crumbs(canvasElement, label)).length).toBe(1);
    await expect((await crumbs(canvasElement, "Fulfil order")).length).toBe(2);
    await expect(await canvas.findByText("Plan the shipment")).toBeInTheDocument();
    await expect(canvas.getByText("Ship within 48h of roast")).toBeInTheDocument();
  },
};

/** Chapter 3, Live state: Subscription is bound to its workflow's runs; no run records exist, so nothing live is shown. */
export const ChapterLiveState: Story = {
  name: "Chapter: Live State",
  args: {
    ...base,
    initialTrail: [ONTOLOGY, { ...ONTOLOGY, nodeId: "objects-4", rowId: "com.northbean.subscription" }],
    inspection: mockInspections["ontology|objects-4|com.northbean.subscription"],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText(/Bound to subscription-lifecycle runs/)).toBeInTheDocument();
    await expect(canvas.getAllByText("No live data").length).toBeGreaterThan(0);
  },
};

/** Chapter 4, Decide: Refund carries its "decided" mark; its action shows the decision and the policy that governs it. */
export const ChapterDecide: Story = {
  name: "Chapter: Decide",
  args: {
    ...base,
    initialTrail: [ONTOLOGY, { ...ONTOLOGY, nodeId: "objects-6", rowId: "com.northbean.approve-refund" }],
    inspection: mockInspections["ontology|objects-6|com.northbean.approve-refund"],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText(/^DEC-WF-001: Refunds over \$50/)).toBeInTheDocument();
    await expect(within(await canvas.findByTestId("group-card-com.northbean.refund")).getAllByText("1 decided").length).toBeGreaterThan(0);
    await expect(within(await canvas.findByTestId("group-row-com.northbean.approve-refund")).getByText("Governed by: Refunds over $50 need a lead")).toBeInTheDocument();
  },
};

/** Chapter 5, Improve: the proposal marked in place (Gift subscription, Gifters), its impact in the chat, and the approval it asks for. */
export const ChapterImprove: Story = {
  name: "Chapter: Improve",
  args: {
    ...base,
    ontology: mockProposedOntology,
    workflows: mockProposedWorkflows,
    initialTrail: [ONTOLOGY, GIFT],
    inspection: mockProposedInspections["ontology|objects-4|com.northbean.gift-subscription"],
    status: mockProposalStatus,
    chatMessages: mockConversation,
    approvalRequest: mockApprovalRequest,
    onApprovalApprove: fn(),
    onApprovalReject: fn(),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(within(await canvas.findByTestId("group-row-com.northbean.gift-subscription")).getAllByText("Added").length).toBeGreaterThan(0);
    await expect(await canvas.findByText("subscription-signup / start")).toBeInTheDocument();
    await expect(await canvas.findByTestId("node-editor-agent-panel")).toBeInTheDocument();
  },
};

/** Selecting an action's row on its card reports where the viewer is. */
export const BehaviorSelectActionRow: Story = {
  name: "Behavior: Select Action Row",
  args: { ...base, initialTrail: [ONTOLOGY, ORDER], onPlaceChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByTestId("group-row-com.northbean.fulfil-order"));
    await expect(args.onPlaceChange).toHaveBeenLastCalledWith(FULFIL);
  },
};

/** The first view shows only the business and the cards one step from it; partly shown groups say so. */
export const BehaviorFirstView: Story = {
  name: "Behavior: First View",
  args: { ...base },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByTestId("group-card-com.northbean.business");
    const cards = [...canvasElement.querySelectorAll("[data-testid^='group-card-']")].map((c) => c.getAttribute("data-testid"));
    await expect(cards.sort()).toEqual(
      ["business", "customerSegment", "metric", "productLine"].map((t) => `group-card-com.northbean.${t}`).sort()
    );
    // Only the focused card (the business) shows its rows.
    await expect(canvasElement.querySelectorAll("[data-testid^='group-row-']").length).toBeGreaterThan(0);
    await expect(within(await canvas.findByTestId("group-card-com.northbean.metric")).queryAllByTestId(/^group-row-/)).toEqual([]);
  },
};

/** The EBM foundation: Vision → Mission → goals by level → hypotheses → experiments, metrics left of the targets, criteria and limits that reference them, each marked by its Key Value Area. */
export const BehaviorEbmFoundation: Story = {
  name: "Behavior: EBM Foundation",
  args: { ...base, startAt: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const groups = ["ebm-vision", "ebm-mission", "ebm-goals-strategic", "ebm-goals-intermediate", "ebm-goals-tactical", "ebm-hypotheses", "ebm-experiments"];
    const xs = await Promise.all(groups.map(async (g) => (await canvas.findByTestId(`group-node-${g}`)).getBoundingClientRect().x));
    await expect(xs).toEqual([...xs].sort((a, b) => a - b));
    // Metrics sit left of what references them (targets, criteria, limits), so › on a metric opens to the right.
    const x = async (g: string) => (await canvas.findByTestId(`group-node-${g}`)).getBoundingClientRect().x;
    for (const g of ["ebm-targets", "ebm-hypotheses", "ebm-experiments"]) await expect(await x("ebm-metrics")).toBeLessThan(await x(g));
    await expect(within(await canvas.findByTestId("group-node-ebm-goals-tactical")).getByText("Fewer skipped deliveries")).toBeInTheDocument();
    await expect(await canvas.findByText("EBM foundation: experiments can’t be inspected yet")).toBeInTheDocument();
    await expect(within(await canvas.findByTestId("group-node-ebm-metrics")).getByText("Current Value (CV) · outcome", { exact: false })).toBeInTheDocument();
  },
};

/** › on the focused card shows one step downstream; ‹ hides it again. Arrows appear only where they do something. */
export const BehaviorRevealOneStep: Story = {
  name: "Behavior: Reveal One Step",
  args: { ...base, initialTrail: [ONTOLOGY, { ...ONTOLOGY, nodeId: "objects-2", rowId: "com.northbean.productLine" }] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByTestId("group-card-com.northbean.coffee")).toBeNull();
    await userEvent.click(await canvas.findByRole("button", { name: "Show what Product Line leads to" }));
    await expect(await canvas.findByTestId("group-card-com.northbean.coffee")).toBeInTheDocument();
    await expect(canvas.queryByTestId("group-card-com.northbean.subscription")).toBeNull();
    // Everything Product Line leads to is shown: › is gone, ‹ hides it again.
    await expect(canvas.queryByRole("button", { name: "Show what Product Line leads to" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Hide what Product Line leads to" }));
    await waitFor(() => expect(canvas.queryByTestId("group-card-com.northbean.coffee")).toBeNull());
    // A property that leads nowhere has no arrows.
    await expect(canvas.queryByRole("button", { name: "Show what name leads to" })).toBeNull();
  },
};

/** The inspector is closed until a node is selected, and there is no canvas info toggle button. */
export const BehaviorInspectorOpensOnSelect: Story = {
  name: "Behavior: Inspector Opens On Select",
  args: { ...base, onPlaceChange: fn() },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByTestId("group-card-com.northbean.business");
    await expect(canvas.queryByTitle("Show inspector")).toBeNull();
    await expect(canvas.queryByTitle("Hide inspector")).toBeNull();
    await expect(canvas.queryByText("Gaps")).toBeNull();
    await userEvent.click(await canvas.findByTestId("group-card-com.northbean.business"));
    await expect(await canvas.findByText("Gaps")).toBeInTheDocument();
  },
};

/** Following a reference in the inspector reveals the chain to its target and focuses it. */
export const BehaviorReferenceRevealsPath: Story = {
  name: "Behavior: Reference Reveals Path",
  args: { ...base, inspection: mockGaps, onPlaceChange: fn() },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByTestId("group-card-com.northbean.coffee")).toBeNull();
    await userEvent.click(await canvas.findByTestId("group-card-com.northbean.business"));
    await userEvent.click(await canvas.findByText("Coffee"));
    for (const t of ["productLine", "coffee"]) await expect(await canvas.findByTestId(`group-card-com.northbean.${t}`)).toBeInTheDocument();
    await expect(within(await canvas.findByTestId("group-card-com.northbean.coffee")).queryAllByTestId(/^group-row-/).length).toBeGreaterThan(0);
  },
};

/** Collapsing a group hides its cards and the edges into it. */
export const BehaviorCollapseGroup: Story = {
  name: "Behavior: Collapse Group",
  args: { ...base },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByTestId("group-card-com.northbean.customerSegment");
    const before = canvasElement.querySelectorAll(".react-flow__edge").length;
    await userEvent.click(await canvas.findByRole("button", { name: "Collapse Business objects · 2" }));
    await waitFor(() => expect(canvas.queryByTestId("group-card-com.northbean.customerSegment")).toBeNull());
    await waitFor(() => expect(canvasElement.querySelectorAll(".react-flow__edge").length).toBeLessThan(before));
  },
};

/** Order → "Fulfil order" → its STS transition, then back to the business by the breadcrumbs. */
export const BehaviorDrillToTransitionAndBack: Story = {
  name: "Behavior: Drill To Transition And Back",
  args: {
    ...base,
    initialTrail: [ONTOLOGY, ORDER, FULFIL],
    inspection: mockInspections["ontology|objects-5|com.northbean.fulfil-order"],
    onPlaceChange: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByText("order-fulfilment / pack"));
    await expect(args.onPlaceChange).toHaveBeenLastCalledWith({ ...FULFILMENT, nodeId: "pack" });
    await expect((await crumbs(canvasElement, "Order Fulfilment")).length).toBe(1);

    await userEvent.click((await crumbs(canvasElement, mockBusinessName))[0]!);
    await expect(args.onPlaceChange).toHaveBeenLastCalledWith(ONTOLOGY);
  },
};

/** The transition's "Plan the shipment" step → the Fulfilment pack's DAG, then back to the action by the breadcrumbs. */
export const BehaviorDrillToPackAndBack: Story = {
  name: "Behavior: Drill To Pack And Back",
  args: {
    ...base,
    initialTrail: [ONTOLOGY, ORDER, FULFIL, FULFILMENT, { ...FULFILMENT, nodeId: "pack" }],
    inspection: mockInspections["workflow:order-fulfilment|pack|"],
    onPlaceChange: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByText("Plan the shipment"));
    await expect(args.onPlaceChange).toHaveBeenLastCalledWith(PACK);
    await expect((await crumbs(canvasElement, "fulfilment (Pack)")).length).toBe(1);

    await userEvent.click((await crumbs(canvasElement, "Fulfil order"))[0]!);
    await expect(args.onPlaceChange).toHaveBeenLastCalledWith(FULFIL);
  },
};

/** A workflow's row on the Workflows card opens its STS workflow, and its pack. */
export const BehaviorWorkflowOpensItsCanvas: Story = {
  name: "Behavior: Workflow Opens Its Canvas",
  args: {
    ...base,
    initialTrail: [ONTOLOGY, { ...ONTOLOGY, nodeId: "workflows", rowId: "order-fulfilment" }],
    inspection: mockInspections["ontology|workflows|order-fulfilment"],
    onPlaceChange: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByText("Open Order Fulfilment workflow"));
    await expect(args.onPlaceChange).toHaveBeenLastCalledWith(FULFILMENT);
    await expect((await crumbs(canvasElement, "Order Fulfilment")).length).toBe(1);
    await expect(await canvas.findByTestId("state-node-placed")).toBeInTheDocument();
  },
};

/** No control anywhere changes the business, and nothing is shown as changed: the view is read-only. */
export const BehaviorNoEditingControls: Story = {
  name: "Behavior: No Editing Controls",
  args: { ...base, initialTrail: [ONTOLOGY, FULFILMENT], inspection: mockInspections["workflow:order-fulfilment|pack|"] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByTestId("state-node-placed");
    const labels = canvas.queryAllByRole("button").map((b) => (b.getAttribute("aria-label") ?? b.textContent ?? "").trim());
    await expect(labels.filter((l) => EDITING.test(l))).toEqual([]);
    await expect(canvasElement.querySelectorAll(".react-flow__node.draggable").length).toBe(0);
    await expect(canvasElement.querySelectorAll(".react-flow__handle.connectable").length).toBe(0);
    await expect(canvas.queryByRole("button", { name: /approve/i })).toBeNull();
    await expect(canvas.queryAllByText("Added")).toEqual([]);
  },
};

/** The chat is closed until the toolbar's chat button opens it. */
export const BehaviorChatOpensFromToolbar: Story = {
  name: "Behavior: Chat Opens From Toolbar",
  args: { ...base },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByTestId("node-editor-agent-panel")).toBeNull();
    await userEvent.click(await canvas.findByRole("button", { name: "Ask the agent" }));
    await expect(await canvas.findByTestId("node-editor-agent-panel")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Hide the agent" }));
    await waitFor(() => expect(canvas.queryByTestId("node-editor-agent-panel")).toBeNull());
  },
};

/** A change shows only as the agent's proposal: marked in place, explained in the chat, applied only by approving there. */
export const BehaviorChangeOnlyThroughChat: Story = {
  name: "Behavior: Change Only Through Chat",
  args: {
    ...base,
    ontology: mockProposedOntology,
    workflows: mockProposedWorkflows,
    initialTrail: [ONTOLOGY, GIFT],
    status: mockProposalStatus,
    chatMessages: mockConversation,
    approvalRequest: mockApprovalRequest,
    onApprovalApprove: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const added = await canvas.findByTestId("group-row-com.northbean.gift-subscription");
    await expect(within(added).getAllByText("Added").length).toBeGreaterThan(0);
    // The approval request opens the chat by itself.
    const chat = within(await canvas.findByTestId("node-editor-agent-panel"));
    await expect(chat.getByText(/Impact:/)).toBeInTheDocument();
    const approve = canvas.getAllByRole("button", { name: /approve/i });
    await expect(approve.length).toBe(1);
    await expect(chat.getByRole("button", { name: /approve/i })).toBe(approve[0]);
    await userEvent.click(approve[0]!);
    await waitFor(() => expect(args.onApprovalApprove).toHaveBeenCalled());
  },
};

/** Ontology edges only run from a column to one on its right: none inside a column, none leftwards. */
export const BehaviorEdgesRunLeftToRight: Story = {
  name: "Behavior: Edges Run Left To Right",
  args: { ...base },
  play: async () => {
    const x = new Map(mockOntology.nodes.map((n) => [n.id, n.position.x]));
    const backwards = mockOntology.edges.filter((e) => !((x.get(e.target) ?? 0) > (x.get(e.source) ?? 0)));
    await expect(backwards.map((e) => e.id)).toEqual([]);
  },
};

/** Version selector and labeled Pull/Deploy actions pass through to NodeEditor without enabling undo/redo/save. */
export const BehaviorVersionSelectorAndReleaseActions: Story = {
  name: "Behavior: Version Selector And Release Actions",
  args: {
    ...base,
    versions: [
      { id: "draft", label: "Draft", badge: "Unpublished", badgeVariant: "outline" },
      { id: "v1.0.2", label: "Release 1.0.2", badge: "Active", badgeVariant: "default" },
      { id: "v1.0.1", label: "Release 1.0.1", badge: "failed", badgeVariant: "destructive", description: "Missing actor role" },
    ],
    currentVersionId: "v1.0.2",
    onVersionSelect: fn(),
    extraActions: [
      [
        { id: "pull", icon: "git-pull-request", label: "Pull", title: "Pull latest from main", variant: "outline", onClick: fn() },
        { id: "deploy", icon: "rocket", label: "Deploy", title: "Deploy PR", variant: "default", onClick: fn() },
      ],
    ],
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByTitle("Undo")).toBeNull();
    await expect(canvas.queryByTitle("Save")).toBeNull();
    const versionTrigger = await canvas.findByTitle("Select version");
    await userEvent.click(versionTrigger);
    const draftOption = await canvas.findByText("Draft");
    await userEvent.click(draftOption);
    await expect(args.onVersionSelect).toHaveBeenCalledWith("draft");
    await expect(canvas.getByRole("button", { name: "Pull" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Deploy" })).toBeInTheDocument();
  },
};
