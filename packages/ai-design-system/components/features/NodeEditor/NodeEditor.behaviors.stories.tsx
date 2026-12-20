/**
 * NodeEditor Behavior Tests
 *
 * Tests user interactions and state changes to prevent regressions.
 */

import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor, within } from "@storybook/test";
import { NodeEditor } from "./NodeEditor";
import { mockVersions, mockNodes, mockEdges, mockBreadcrumbs, mockGroupNodes, mockGroupEdges } from "./NodeEditor.mocks";

const meta = {
  title: "Features/NodeEditor/Behaviors",
  component: NodeEditor,
  tags: ["test"],
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof NodeEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Version Select Behavior
 *
 * Tests that the version dropdown opens and lists versions.
 */
export const VersionSelect: Story = {
  args: {
    workflowName: "Order Processing Workflow",
    versions: mockVersions,
    currentVersionId: "v4",
    onVersionSelect: fn(),
    nodes: mockNodes,
    edges: mockEdges,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const versionTrigger = canvas.getByTitle("Select version");
    await expect(versionTrigger).toBeInTheDocument();

    await userEvent.click(versionTrigger);

    const v1 = await canvas.findByText("v1");
    await expect(v1).toBeInTheDocument();
  },
};

/**
 * Undo Disabled Initially
 *
 * Tests that the undo button is disabled when canUndo is false.
 */
export const UndoDisabledInitially: Story = {
  args: {
    workflowName: "Order Processing Workflow",
    versions: mockVersions,
    currentVersionId: "v4",
    nodes: mockNodes,
    edges: mockEdges,
    canUndo: false,
    canRedo: false,
    onUndo: fn(),
    onRedo: fn(),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const undoButton = canvas.getByTitle("Undo");
    await expect(undoButton).toBeInTheDocument();
    await expect(undoButton).toBeDisabled();
  },
};

/**
 * Save Button Triggers Callback
 *
 * Tests that clicking save calls onSave.
 */
export const SaveButtonTriggersCallback: Story = {
  args: {
    workflowName: "Order Processing Workflow",
    versions: mockVersions,
    currentVersionId: "v4",
    nodes: mockNodes,
    edges: mockEdges,
    canUndo: true,
    isSaving: false,
    hasUnsavedChanges: true,
    onSave: fn(),
    onCancel: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    const saveButton = canvas.getByTitle("Save");
    await expect(saveButton).toBeInTheDocument();

    await userEvent.click(saveButton);

    await waitFor(() => {
      expect(args.onSave).toHaveBeenCalled();
    });
  },
};

/**
 * Cancel Button Triggers Callback
 *
 * Tests that clicking cancel calls onCancel.
 */
export const CancelButtonTriggersCallback: Story = {
  args: {
    workflowName: "Order Processing Workflow",
    versions: mockVersions,
    currentVersionId: "v4",
    nodes: mockNodes,
    edges: mockEdges,
    onSave: fn(),
    onCancel: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    const cancelButton = canvas.getByTitle("Cancel");
    await expect(cancelButton).toBeInTheDocument();

    await userEvent.click(cancelButton);

    await waitFor(() => {
      expect(args.onCancel).toHaveBeenCalled();
    });
  },
};

/** Selecting an earlier breadcrumb reports its index */
export const BreadcrumbReturns: Story = {
  args: {
    nodes: mockNodes,
    edges: mockEdges,
    breadcrumbs: mockBreadcrumbs,
    onBreadcrumbSelect: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByText("Order system"));
    await waitFor(() => expect(args.onBreadcrumbSelect).toHaveBeenCalledWith(0));
  },
};

/** A status is announced */
export const StatusIsAnnounced: Story = {
  args: {
    nodes: mockNodes,
    edges: mockEdges,
    status: { tone: "error", title: "Latest data has errors", details: ["bad reference"] },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Latest data has errors");
  },
};


/** Selecting a group's row reports the group and the row */
export const RowSelectReports: Story = {
  args: {
    nodes: mockGroupNodes,
    edges: mockGroupEdges,
    hideDefaultActions: true,
    onRowSelect: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByTestId("group-row-customer.order"));
    await waitFor(() => expect(args.onRowSelect).toHaveBeenCalledWith("people", "customer.order"));
  },
};

/** The chat button opens the agent panel and closes it again */
export const AgentPanelToggles: Story = {
  args: {
    nodes: mockNodes,
    edges: mockEdges,
    hideDefaultActions: true,
    agentPanel: <div>Agent chat</div>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByTestId("node-editor-agent-panel")).toBeNull();
    await userEvent.click(await canvas.findByRole("button", { name: "Ask the agent" }));
    await expect(await canvas.findByTestId("node-editor-agent-panel")).toHaveTextContent("Agent chat");
    await userEvent.click(canvas.getByRole("button", { name: "Hide the agent" }));
    await waitFor(() => expect(canvas.queryByTestId("node-editor-agent-panel")).toBeNull());
  },
};

/** The agent panel opens by itself when the agent asks for attention */
export const AgentPanelOpensOnAttention: Story = {
  args: {
    nodes: mockNodes,
    edges: mockEdges,
    hideDefaultActions: true,
    agentPanel: <div>Agent chat</div>,
    agentPanelAttention: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByTestId("node-editor-agent-panel")).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Hide the agent" })).toHaveAttribute("aria-pressed", "true");
  },
};

/** Selecting a row highlights the edges of its card and what they reach */
export const SelectionHighlightsEdges: Story = {
  args: {
    nodes: mockGroupNodes,
    edges: mockGroupEdges,
    hideDefaultActions: true,
    selection: { nodeId: "people", rowId: "customer.order" },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(async () => expect(await canvas.findByTestId("group-card-order")).toHaveClass("ring-2"));
  },
};

/** Progressive disclosure: only revealed cards show, the focused one with its rows; › asks to show what it leads to */
export const RevealedCardsAndReveal: Story = {
  args: {
    nodes: mockGroupNodes,
    edges: mockGroupEdges,
    hideDefaultActions: true,
    revealed: ["people|customer"],
    focus: { nodeId: "people", rowId: "customer" },
    onReveal: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByTestId("group-card-customer")).toBeInTheDocument();
    await expect(canvas.queryByTestId("group-card-order")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Show what Customer leads to" }));
    await waitFor(() => expect(args.onReveal).toHaveBeenCalledWith("show", "people", "customer"));
    // Nothing it leads to is shown yet, so there is nothing to hide.
    await expect(canvas.queryByRole("button", { name: "Hide what Customer leads to" })).toBeNull();
  },
};

/** Progressive disclosure closes empty columns and stacks revealed groups tightly */
export const CompactsHiddenColumnsAndRows: Story = {
  args: {
    nodes: [
      { ...mockGroupNodes[0]!, id: "col0-hidden", position: { x: 0, y: 0 }, data: { ...mockGroupNodes[0]!.data, cards: [{ id: "hidden-top", title: "Hidden top" }] } },
      { ...mockGroupNodes[0]!, id: "col0-bottom", position: { x: 0, y: 560 } },
      { ...mockGroupNodes[1]!, id: "col2-right", position: { x: 896, y: 0 } },
    ],
    edges: [],
    hideDefaultActions: true,
    revealed: ["col0-bottom|customer", "col2-right|item"],
    focus: { nodeId: "col0-bottom", rowId: "customer" },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const leftGroup = (await canvas.findByTestId("group-card-customer")).closest("[data-id='col0-bottom']");
    const rightGroup = (await canvas.findByTestId("group-card-item")).closest("[data-id='col2-right']");
    await expect(leftGroup).toHaveStyle({ transform: "translate(0px, 0px)" });
    await expect(rightGroup).toHaveStyle({ transform: "translate(384px, 0px)" });
  },
};

/** Edges stay attached to a collapsed group's header instead of disappearing */
export const EdgesStayVisibleWhenGroupCollapsed: Story = {
  args: {
    nodes: [
      mockGroupNodes[0]!,
      { ...mockGroupNodes[1]!, data: { ...mockGroupNodes[1]!.data, collapsed: true } },
    ],
    edges: mockGroupEdges,
    hideDefaultActions: true,
    revealed: ["people|customer", "objects|order"],
    focus: { nodeId: "people", rowId: "customer" },
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector("[data-id='places']")).not.toBeNull());
  },
};

/** A docked side panel beside the canvas, and the agent panel opened beside both */
export const SidePanelAndAgentPanel: Story = {
  args: {
    nodes: mockGroupNodes,
    edges: mockGroupEdges,
    hideDefaultActions: true,
    sidePanel: <aside>Side panel</aside>,
    agentPanel: <div>Agent chat</div>,
    agentPanelAttention: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("Side panel")).toBeInTheDocument();
    await expect(await canvas.findByTestId("node-editor-agent-panel")).toHaveTextContent("Agent chat");
  },
};
