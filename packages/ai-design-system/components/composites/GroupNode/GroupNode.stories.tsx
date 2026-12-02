import type { Meta, StoryObj } from "@storybook/react";
import { ReactFlowProvider } from "@xyflow/react";
import { fn } from "@storybook/test";
import { GroupNode } from "./GroupNode";
import "@xyflow/react/dist/style.css";

/**
 * GroupNode Composite Stories
 *
 * A group of one kind of thing on a graph canvas: tinted, with a count and a
 * collapse control. Inside it, a card per concept — its name, a one-line
 * definition, its owner and its state marks — with compact typed rows. Every
 * card and row has its own handles, so edges connect items of different groups.
 *
 * ## Features
 * - Three tiers: group, cards, rows in sections
 * - Handles per card and row (`<id>:in` on the left, `<id>:out` on the right)
 * - State marks on cards (live, proposed change, gap, decided) and on rows (e.g. governed, a metric's Key Value Area)
 * - Progressive disclosure: with a focused card, the others show their title and mark icons; on the focused card (and its selected or hovered row) › shows what it leads to and ‹ hides it, only where there is something to show or hide; a partly shown group reads "<shown> of <total>"
 * - Collapse of the group and of each card, reported to the consumer (no state inside)
 *
 * ## Accessibility
 * - Cards and rows are buttons; the selected one is announced as pressed
 * - Collapse and step controls are drawn small with a 44px hit area
 * - Rows are compact under the design system's dense-canvas-row exception, and stay keyboard reachable
 * - Changes, flags and marks carry text, not colour alone
 *
 * ## Usage Guidelines
 *
 * ### Do's
 * - Give every card and row a stable id; edges attach to its handles
 * - Hold collapse and selection state in the consuming feature
 *
 * ### Don'ts
 * - Don't use for a single item (use a node composite)
 * - Don't use without a ReactFlowProvider
 */
const meta = {
  title: "Composites/GroupNode",
  component: GroupNode,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <ReactFlowProvider>
        <Story />
      </ReactFlowProvider>
    ),
  ],
  parameters: { layout: "padded" },
} satisfies Meta<typeof GroupNode>;

export default meta;
type Story = StoryObj<typeof meta>;

const cards = [
  {
    id: "order",
    title: "Order",
    icon: "box",
    definition: "A customer's request to buy products.",
    owner: "sales-agent",
    marks: [{ kind: "live" as const, label: "No live data" }],
    sections: [
      { id: "properties", label: "Properties", rows: [{ id: "order#id", label: "id", caption: "string", icon: "hexagon" }, { id: "order#total", label: "total", caption: "double", icon: "hexagon" }] },
      { id: "actions", label: "Actions", rows: [{ id: "order.cancel", label: "Cancel order", icon: "play", marks: [{ kind: "governed" as const, label: "Governed by: Cancel within 24h" }] }] },
      { id: "metrics", label: "Metrics", rows: [{ id: "metric.churn", label: "Monthly churn", icon: "pie-chart", marks: [{ kind: "valueArea" as const, label: "Current Value (CV) · outcome" }] }] },
    ],
  },
  {
    id: "invoice",
    title: "Invoice",
    icon: "box",
    owner: "billing-agent",
    marks: [{ kind: "gap" as const, label: "No definition" }],
    sections: [{ id: "properties", label: "Properties", rows: [{ id: "invoice#id", label: "id", caption: "string", icon: "hexagon" }] }],
  },
];

const handlers = { onSelect: fn(), onCollapsedChange: fn(), onCardCollapsedChange: fn() };

/** A group of two cards with their rows. */
export const Default: Story = {
  args: { id: "objects", data: { type: "cardGroup", label: "Business objects", icon: "box", tone: "chart-1", cards, ...handlers } },
};

/** Progressive disclosure: Order is focused (rows; › shows what it leads to, ‹ hides it); Invoice shows its title and mark icons; the header reads 2 of 3. */
export const FocusedCard: Story = {
  args: {
    id: "objects",
    data: { type: "cardGroup", label: "Business objects", icon: "box", tone: "chart-1", cards, focusedCardId: "order", selectedId: "order.cancel", highlightedIds: ["order#total"], expandableIds: ["order", "order.cancel"], collapsibleIds: ["order"], onShowDownstream: fn(), onHideDownstream: fn(), total: 3, ...handlers },
  },
};

/** Proposed changes in place: an added row and a changed card, with its mark. */
export const ProposedChange: Story = {
  args: {
    id: "objects",
    data: {
      type: "cardGroup", label: "Business objects", icon: "box", tone: "chart-1", ...handlers,
      cards: [{ ...cards[0]!, change: "changed" as const, marks: [{ kind: "change" as const, label: "Changed" }, { kind: "decided" as const, label: "1 decision" }], sections: [{ id: "actions", label: "Actions", rows: [{ id: "order.cancel", label: "Cancel order", icon: "play" }, { id: "order.refund", label: "Refund order", icon: "play", change: "added" as const }] }] }],
    },
  },
};

/** A collapsed card, and a flagged row. */
export const CollapsedCard: Story = {
  args: {
    id: "objects",
    data: {
      type: "cardGroup", label: "Business objects", icon: "box", tone: "chart-1", ...handlers, collapsedCardIds: ["order"],
      cards: [cards[0]!, { ...cards[1]!, sections: [{ id: "actions", label: "Actions", rows: [{ id: "invoice.void", label: "Void invoice", icon: "play", flag: { label: "No implementation" } }] }] }],
    },
  },
};

/** The group collapsed: only its header shows; edges stay attached to it. */
export const Collapsed: Story = {
  args: { id: "objects", data: { type: "cardGroup", label: "Business objects", icon: "box", tone: "chart-1", cards, collapsed: true, ...handlers } },
};
