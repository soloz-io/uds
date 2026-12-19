"use client";

import { useMemo, useState, type ReactNode } from "react";
import { WorkflowToolbar, WorkflowToolbarActions } from "@/components/composites/WorkflowToolbar";
import { WorkflowCanvas } from "@/components/blocks/WorkflowCanvas";
import { SectionLayout } from "@/components/blocks/SectionLayout";
import { AppBreadcrumb } from "@/components/composites/AppBreadcrumb";
import { GraphStatusBanner, type GraphStatusBannerProps } from "@/components/composites/GraphStatusBanner";
import type { WorkflowNode, WorkflowEdge } from "@/components/blocks/WorkflowCanvas";
import type { ToolbarAction, WorkflowVersion } from "@/components/composites/WorkflowToolbar";
import type { Connection, NodeChange, EdgeChange } from "@xyflow/react";
import { cn } from "@/lib/utils";

export type HighlightStatus = "active" | "pending" | "done" | "error";

const GLOW: Record<HighlightStatus, string> = {
  active: "0 0 14px 5px rgba(99, 102, 241, 0.9)",
  pending: "0 0 14px 5px rgba(251, 146, 60, 1)",
  done: "0 0 10px 3px rgba(34, 197, 94, 0.75)",
  error: "0 0 14px 5px rgba(239, 68, 68, 0.9)",
};

export interface NodeStatusEntry {
  nodeId: string;
  status: string;
}

/** The state of the data the editor shows. */
export type NodeEditorStatus = Omit<GraphStatusBannerProps, "className">;

/** One level of a graph hierarchy shown in the breadcrumb. */
export interface NodeEditorBreadcrumb {
  id: string;
  label: string;
}

export interface NodeEditorProps {
  // Toolbar — left
  workflowName?: string;
  versions?: WorkflowVersion[];
  currentVersionId?: string;
  onVersionSelect?: (versionId: string) => void;

  // Canvas
  nodes?: WorkflowNode[];
  edges?: WorkflowEdge[];
  onNodesChange?: (changes: NodeChange[]) => void;
  onEdgesChange?: (changes: EdgeChange[]) => void;
  onConnect?: (connection: Connection) => void;
  onNodeClick?: (event: React.MouseEvent, node: WorkflowNode) => void;
  /** An explicit open action on a node (double-click), distinct from selecting it */
  onNodeDoubleClick?: (event: React.MouseEvent, node: WorkflowNode) => void;
  onEdgeClick?: (event: React.MouseEvent, edge: WorkflowEdge) => void;

  /**
   * Where the viewer is in a hierarchy of graphs, outermost first. The last
   * entry is the current graph; selecting an earlier one returns to it.
   */
  breadcrumbs?: NodeEditorBreadcrumb[];
  onBreadcrumbSelect?: (index: number) => void;

  /** The state of the data the graph shows (current, updating, failed with details), shown top-right */
  status?: NodeEditorStatus;

  // Toolbar — right actions
  isSaving?: boolean;
  hasUnsavedChanges?: boolean;
  canUndo?: boolean;
  canRedo?: boolean;
  onSave?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;

  /** Extra toolbar action groups prepended before the default undo/redo/save buttons. */
  extraActions?: ToolbarAction[][];

  showMinimap?: boolean;
  interactive?: boolean;
  panOnDrag?: boolean | number[];
  selectionOnDrag?: boolean;
  hideDefaultActions?: boolean;
  hideWorkflowName?: boolean;
  className?: string;

  /** Runtime node statuses from the API. NodeEditor derives highlights internally. */
  nodeStatuses?: NodeStatusEntry[];
  /** Per-node actions */
  nodeActions?: Record<string, ToolbarAction[]>;

  /** Consumer-provided overlay rendered in the canvas top-center (e.g. a device-preview toolbar). */
  topCenter?: React.ReactNode;

  /** Forwarded to WorkflowCanvas — change this value to trigger a fitView(). */
  fitViewSignal?: string | number;

  /**
   * The selected node, and the item (a group's card or row) when one is
   * selected. The edges that touch the selection (for a group item, its whole
   * card) are highlighted, and the nodes and items they reach. An edge whose
   * data has `onSelection: true` is drawn only while the selection touches it.
   */
  selection?: NodeEditorSelection | null;
  /** An item (card or row) of a group node was selected */
  onRowSelect?: (nodeId: string, rowId: string) => void;

  /**
   * Progressive disclosure on group canvases: the cards shown, as
   * `<groupNodeId>|<cardId>`. Absent shows every card. When given, only the
   * selection's card shows its rows; the others show their title, and edges are
   * drawn only between shown cards of expanded groups.
   */
  revealed?: string[];
  /** The focused card (it shows its rows and ‹ ›); defaults to the selection's card */
  focus?: NodeEditorSelection | null;
  /** › or ‹ on the focused card or row: show what it leads to, or hide it again */
  onReveal?: (action: "show" | "hide", nodeId: string, itemId: string) => void;

  /** Docked beside the canvas, e.g. an inspector of the selection */
  sidePanel?: ReactNode;
  /**
   * The agent's chat. A toolbar button opens and closes it beside the canvas;
   * absent hides both.
   */
  agentPanel?: ReactNode;
  /** Opens the agent panel when it becomes true, e.g. when the agent asks for something */
  agentPanelAttention?: boolean;
  /** Optional centered overlay shown inside the canvas when there are no nodes */
  emptyState?: ReactNode;
}

/** A selected node, and the item (a group's card or row) when one is selected. */
export interface NodeEditorSelection {
  nodeId: string;
  /** A card or row of a group node */
  rowId?: string;
}

type GroupData = {
  type: "cardGroup";
  collapsed?: boolean;
  collapsedCardIds?: string[];
  cards: Array<{ id: string }>;
  onCollapsedChange?: (collapsed: boolean) => void;
  onCardCollapsedChange?: (cardId: string, collapsed: boolean) => void;
  selectedId?: string;
  highlightedIds?: string[];
  onSelect?: (id: string) => void;
  focusedCardId?: string;
  expandableIds?: string[];
  collapsibleIds?: string[];
  onShowDownstream?: (id: string) => void;
  onHideDownstream?: (id: string) => void;
};

type GroupCard = {
  id: string;
  definition?: string;
  owner?: string;
  marks?: unknown[];
  sections?: Array<{ rows: Array<{ id: string }> }>;
};

const GROUP_WIDTH = 288;
const COMPACT_COLUMN_STEP = GROUP_WIDTH + 96;
const COMPACT_ROW_GAP = 32;

const estimateCardHeight = (card: GroupCard, { collapsed, expanded }: { collapsed: boolean; expanded: boolean }) => {
  let height = 56 + (card.definition ? 20 : 0) + (card.owner ? 18 : 0) + (card.marks?.length ? 26 : 0);
  if (!collapsed && expanded && card.sections?.length) {
    height += card.sections.reduce((acc, s) => acc + 28 + s.rows.length * 24, 0) + 8;
  }
  return height;
};

/** Estimate the rendered height of a card group so compacted columns stack cleanly. */
const estimateGroupHeight = (
  cards: GroupCard[],
  { collapsed, collapsedCardIds, focusedCardId }: { collapsed: boolean; collapsedCardIds: string[]; focusedCardId?: string },
) => {
  if (collapsed) return 48;
  const cardsHeight = cards.reduce(
    (acc, card, idx) =>
      acc +
      (idx > 0 ? 8 : 0) +
      estimateCardHeight(card, {
        collapsed: collapsedCardIds.includes(card.id),
        expanded: focusedCardId === undefined || focusedCardId === card.id,
      }),
    0,
  );
  return 48 + cardsHeight;
};

/** Compact columns horizontally and stack revealed card groups from the column top so hidden groups leave no gaps. */
export const compactGroupLayout = (
  groupNodes: WorkflowNode[],
  viewNodes: WorkflowNode[],
  shown: Set<string>,
) => {
  if (!groupNodes.length) return;
  const groupXs = [...new Set(groupNodes.map((n) => n.position.x))].sort((a, b) => a - b);
  const columnStep = groupXs.length > 1 ? Math.min(...groupXs.slice(1).map((x, i) => x - groupXs[i]!)) : 0;
  const compactStep = columnStep ? Math.min(columnStep, COMPACT_COLUMN_STEP) : 0;
  const shownXs = [...new Set(viewNodes.filter((n) => n.type === "cardGroup").map((n) => n.position.x))].sort((a, b) => a - b);
  const baseX = groupXs[0] ?? 0;
  const baseY = Math.min(...groupNodes.map((n) => n.position.y));
  const columns = new Map<number, WorkflowNode[]>();

  for (const n of viewNodes) {
    if (n.type !== "cardGroup") continue;
    const x = compactStep ? baseX + shownXs.indexOf(n.position.x) * compactStep : n.position.x;
    n.position = { ...n.position, x };
    const col = columns.get(x) ?? [];
    col.push(n);
    columns.set(x, col);
  }
  if (!shown.size) return;
  for (const col of columns.values()) {
    col.sort((a, b) => a.position.y - b.position.y);
    let y = baseY;
    for (const n of col) {
      const data = n.data as GroupData;
      n.position = { ...n.position, y };
      y +=
        estimateGroupHeight(data.cards as GroupCard[], {
          collapsed: Boolean(data.collapsed),
          collapsedCardIds: data.collapsedCardIds ?? [],
          focusedCardId: data.focusedCardId,
        }) + COMPACT_ROW_GAP;
    }
  }
};

/** The item a group handle belongs to (`<id>:in` / `<id>:out`). */
const itemOf = (handle: string | null | undefined) => (handle ? handle.replace(/:(in|out)$/, "") : undefined);

/** An end of an edge: a node, and the item of a group when the edge attaches to one. */


function statusToGlow(status: string): HighlightStatus | null {
  switch (status) {
    case 'running': return 'active';
    case 'pending_hitl': return 'pending';
    case 'success':
    case 'completed': return 'done';
    case 'error':
    case 'failed': return 'error';
    default: return null;
  }
}

export function NodeEditor({
  workflowName,
  versions,
  currentVersionId,
  onVersionSelect,
  nodes = [],
  edges = [],
  onNodesChange,
  onEdgesChange,
  onConnect,
  onNodeClick,
  onNodeDoubleClick,
  onEdgeClick,
  breadcrumbs,
  onBreadcrumbSelect,
  status,
  isSaving = false,
  hasUnsavedChanges = false,
  canUndo = false,
  canRedo = false,
  onSave,
  onUndo,
  onRedo,
  extraActions,
  showMinimap,
  interactive = false,
  panOnDrag = false,
  selectionOnDrag,
  hideDefaultActions = false,
  hideWorkflowName = false,
  className,
  nodeStatuses,
  nodeActions,
  topCenter,
  fitViewSignal,
  selection,
  onRowSelect,
  revealed,
  focus,
  onReveal,
  sidePanel,
  agentPanel,
  agentPanelAttention,
  emptyState,
}: NodeEditorProps) {
  const attention = Boolean(agentPanelAttention);
  const [showAgent, setShowAgent] = useState(attention);
  const [prevAttention, setPrevAttention] = useState(attention);
  // Asking opens the panel the question is in.
  if (attention !== prevAttention) {
    setPrevAttention(attention);
    if (attention) setShowAgent(true);
  }
  // Groups and cards the viewer collapsed or expanded, over what their data says.
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [collapsedCards, setCollapsedCards] = useState<Record<string, boolean>>({});

  const highlightedNodes = useMemo(
    () => {
      const statusGlows: Record<string, HighlightStatus> = {};
      for (const ns of nodeStatuses ?? []) {
        const g = statusToGlow(ns.status);
        if (g) statusGlows[ns.nodeId] = g;
      }

      return nodes.map((n: WorkflowNode) => {
        const glow: HighlightStatus | undefined =
          statusGlows[n.id] ??
          (nodeActions?.[n.id]?.some((a) => a.switcher) ? 'pending' : undefined) ??
          (statusToGlow((n.data as { status?: string } | undefined)?.status ?? '') || undefined);

        const actions = nodeActions?.[n.id];

        if (!glow && !actions) return n;
        return {
          ...n,
          data: {
            ...n.data,
            actions,
            highlightStatus: glow,
          },
          style: { ...(n.style ?? {}), boxShadow: glow ? GLOW[glow] : undefined },
        };
      });
    },
    [nodes, nodeStatuses, nodeActions],
  );
  // What group canvases add: progressive disclosure, collapse, and the selection's edges highlighted.
  const view = useMemo(() => {
    // Without a selection or group nodes there is nothing to add: the canvas gets exactly what it was given.
    if (!selection?.nodeId && !focus?.nodeId && !highlightedNodes.some((n: WorkflowNode) => n.type === "cardGroup")) {
      return { nodes: highlightedNodes, edges };
    }
    const nodeId = selection?.nodeId;
    const itemId = selection?.rowId;

    // The card each item of each group belongs to.
    const cardOf = new Map<string, string>();
    for (const n of highlightedNodes) {
      if (n.type !== "cardGroup") continue;
      for (const c of (n.data as GroupData).cards as GroupCard[]) {
        cardOf.set(`${n.id}|${c.id}`, c.id);
        for (const s of c.sections ?? []) for (const r of s.rows) cardOf.set(`${n.id}|${r.id}`, c.id);
      }
    }
    const selectedCard = nodeId && itemId ? cardOf.get(`${nodeId}|${itemId}`) : undefined;
    const focusNode = focus?.nodeId ?? (selectedCard ? nodeId : undefined);
    const focusCard = focus?.nodeId && focus.rowId ? cardOf.get(`${focus.nodeId}|${focus.rowId}`) : selectedCard;
    const shown = revealed ? new Set(revealed) : undefined;
    const isCollapsed = (n: string) => {
      const node = highlightedNodes.find((x: WorkflowNode) => x.id === n);
      return node?.type === "cardGroup" && Boolean(collapsed[n] ?? (node.data as GroupData).collapsed);
    };
    // An edge end is visible when its node is not a group, or its card is shown in an expanded group.
    const visibleEnd = (n: string, handle: string | null | undefined) => {
      const card = cardOf.get(`${n}|${itemOf(handle) ?? ""}`);
      if (card === undefined) return true;
      return !isCollapsed(n) && (!shown || shown.has(`${n}|${card}`));
    };
    // The selection's edges: for a group item, every edge of its card.
    const touchesEnd = (n: string, handle: string | null | undefined) =>
      n === nodeId && (!itemId || (selectedCard !== undefined ? cardOf.get(`${n}|${itemOf(handle) ?? ""}`) === selectedCard : itemOf(handle) === itemId));
    const path = new Set(edges.filter((e) => Boolean(nodeId) && (touchesEnd(e.source, e.sourceHandle) || touchesEnd(e.target, e.targetHandle))).map((e) => e.id));

    const reachedItems = new Map<string, Set<string>>();
    const reachedNodes = new Set<string>();
    for (const e of edges) {
      if (!path.has(e.id)) continue;
      for (const [node, handle] of [[e.source, e.sourceHandle], [e.target, e.targetHandle]] as const) {
        if (touchesEnd(node, handle)) continue;
        const item = itemOf(handle);
        if (item) reachedItems.set(node, (reachedItems.get(node) ?? new Set()).add(item));
        else reachedNodes.add(node);
      }
    }
    // For each item of the focused card: the cards it leads to (for the card itself, through any of its items).
    const leadsTo = (n: string, item: string) => {
      const isCard = cardOf.get(`${n}|${item}`) === item;
      return edges
        .filter((e) => e.source === n && (isCard ? cardOf.get(`${n}|${itemOf(e.sourceHandle) ?? ""}`) === item : itemOf(e.sourceHandle) === item))
        .flatMap((e) => {
          const card = cardOf.get(`${e.target}|${itemOf(e.targetHandle) ?? ""}`);
          return card ? [`${e.target}|${card}`] : [];
        });
    };
    const groupNodes = highlightedNodes.filter((n: WorkflowNode) => n.type === "cardGroup");

    const viewNodes = highlightedNodes.flatMap((n: WorkflowNode) => {
      if (n.type !== "cardGroup") {
        if (!nodeId) return [n];
        return [{ ...n, selected: n.id === nodeId || reachedNodes.has(n.id) }];
      }
      const data = n.data as GroupData;
      const cards = shown ? (data.cards as GroupCard[]).filter((c) => shown.has(`${n.id}|${c.id}`)) : (data.cards as GroupCard[]);
      if (!cards.length) return [];
      const cardCollapse = (cardId: string) => collapsedCards[`${n.id}|${cardId}`];
      const focusedHere = n.id === focusNode ? focusCard : undefined;
      const focusedItems = focusedHere
        ? [focusedHere, ...((cards.find((c) => c.id === focusedHere)?.sections ?? []).flatMap((s) => s.rows.map((r) => r.id)))]
        : [];
      const downstream = new Map(focusedItems.map((item) => [item, leadsTo(n.id, item)]));
      return [
        {
          ...n,
          position: { ...n.position },
          data: {
            ...data,
            cards,
            total: data.cards.length,
            collapsed: collapsed[n.id] ?? data.collapsed,
            onCollapsedChange: (c: boolean) => setCollapsed((prev) => ({ ...prev, [n.id]: c })),
            collapsedCardIds: cards.map((c) => c.id).filter((id) => cardCollapse(id) ?? (data.collapsedCardIds ?? []).includes(id)),
            onCardCollapsedChange: (cardId: string, c: boolean) => setCollapsedCards((prev) => ({ ...prev, [`${n.id}|${cardId}`]: c })),
            selectedId: n.id === nodeId ? itemId : undefined,
            highlightedIds: [...(reachedItems.get(n.id) ?? [])],
            onSelect: onRowSelect ? (id: string) => onRowSelect(n.id, id) : undefined,
            // With progressive disclosure, only the focused card shows its rows (none is focused until one is selected).
            ...(shown ? { focusedCardId: focusedHere ?? "" } : {}),
            ...(shown && onReveal && focusedHere
              ? {
                  expandableIds: focusedItems.filter((item) => downstream.get(item)!.some((c) => !shown.has(c))),
                  collapsibleIds: focusedItems.filter((item) => downstream.get(item)!.some((c) => shown.has(c))),
                  onShowDownstream: (id: string) => onReveal("show", n.id, id),
                  onHideDownstream: (id: string) => onReveal("hide", n.id, id),
                }
              : {}),
          },
        } as WorkflowNode,
      ];
    });
    if (shown) compactGroupLayout(groupNodes, viewNodes, shown);
    // Curved edges show the path themselves; other edges are animated along it.
    // An edge marked `onSelection` is drawn only while the selection touches it.
    const viewEdges = edges
      .filter((e) => visibleEnd(e.source, e.sourceHandle) && visibleEnd(e.target, e.targetHandle))
      .filter((e) => !(e.data as { onSelection?: boolean } | undefined)?.onSelection || path.has(e.id))
      .map((e) =>
        !path.has(e.id) ? e : e.type === "flow" || e.type === "association" ? { ...e, data: { ...(e.data ?? {}), highlighted: true } } : { ...e, type: "animated" }
      );
    return { nodes: viewNodes, edges: viewEdges };
  }, [highlightedNodes, edges, selection, onRowSelect, revealed, focus, onReveal, collapsed, collapsedCards]);

  const defaultActionGroups: ToolbarAction[][] = [
    [
      { id: "undo", icon: "undo-2", title: "Undo", onClick: onUndo, disabled: !canUndo },
      { id: "redo", icon: "redo-2", title: "Redo", onClick: onRedo, disabled: !canRedo },
      { id: "save", icon: "save", title: "Save", onClick: onSave, loading: isSaving, indicator: hasUnsavedChanges },
    ],
  ];

  let allActionGroups: ToolbarAction[][] = [];
  if (extraActions) allActionGroups = [...allActionGroups, ...extraActions];
  if (!hideDefaultActions) allActionGroups = [...allActionGroups, ...defaultActionGroups];
  if (agentPanel) {
    allActionGroups = [
      ...allActionGroups,
      [{ id: "agent", icon: "message-circle", title: showAgent ? "Hide the agent" : "Ask the agent", active: showAgent, onClick: () => setShowAgent(!showAgent) }],
    ];
  }

  const showTopLeftToolbar = (!hideWorkflowName && workflowName) || (versions && versions.length > 0);
  const hasBreadcrumbs = Boolean(breadcrumbs && breadcrumbs.length > 0);

  const canvas = (
    <div className="relative h-full w-full">
      <WorkflowCanvas
        className="h-full w-full"
        edges={view.edges}
        interactive={interactive}
        panOnDrag={panOnDrag}
        selectionOnDrag={selectionOnDrag}
        nodes={view.nodes}
        showMinimap={showMinimap}
        fitViewSignal={fitViewSignal}
        anchorNodeId={selection?.nodeId ?? focus?.nodeId}
        topLeft={
          showTopLeftToolbar || hasBreadcrumbs ? (
            <div className="flex flex-col items-start gap-2">
              {hasBreadcrumbs && (
                <AppBreadcrumb
                  data-testid="node-editor-breadcrumb"
                  className="rounded-md border border-border bg-card px-3 py-1.5 text-xs"
                  items={breadcrumbs!.map((crumb, index) => ({
                    label: crumb.label,
                    onClick: (event: React.MouseEvent<HTMLAnchorElement>) => {
                      event.preventDefault();
                      onBreadcrumbSelect?.(index);
                    },
                  }))}
                />
              )}
              {showTopLeftToolbar && (
                <WorkflowToolbar
                  currentVersionId={currentVersionId}
                  versions={versions}
                  workflowName={workflowName}
                  hideWorkflowName={hideWorkflowName || hasBreadcrumbs}
                  onVersionSelect={onVersionSelect}
                />
              )}
            </div>
          ) : undefined
        }
        topRight={
          <div className="flex flex-col items-end gap-2">
            <WorkflowToolbarActions actionGroups={allActionGroups} />
            {status && <GraphStatusBanner tone={status.tone} title={status.title} details={status.details} />}
          </div>
        }
        topCenter={topCenter}
        onConnect={onConnect}
        onEdgesChange={onEdgesChange}
        onNodesChange={onNodesChange}
        onNodeClick={onNodeClick}
        onNodeDoubleClick={onNodeDoubleClick}
        onEdgeClick={onEdgeClick}
      />
      {view.nodes.length === 0 && emptyState && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
          <div className="pointer-events-auto">{emptyState}</div>
        </div>
      )}
    </div>
  );

  // Without panels the editor is exactly the canvas, as it has always been.
  if (!sidePanel && !agentPanel) {
    return (
      <div
        className={cn("relative h-screen w-full", className)}
        data-testid="workflow-builder"
      >
        {canvas}
      </div>
    );
  }

  const main = (
    <div className="flex h-full min-w-0 flex-1">
      <div className="relative h-full min-w-0 flex-1">{canvas}</div>
      {sidePanel}
    </div>
  );

  return (
    <div className={cn("relative flex h-screen w-full overflow-hidden", className)} data-testid="workflow-builder">
      {agentPanel ? (
        // The agent's chat beside the canvas, as EvalDashboardFeature's agent panel: resizable, 30% by default.
        <SectionLayout
          dragHandleColor="border"
          orientation="horizontal"
          resizable={true}
          padded={false}
          className="h-full w-full"
          sections={[
            { id: "canvas", defaultSize: showAgent ? 70 : 100, minSize: 50, content: main },
            ...(showAgent
              ? [{ id: "agent", defaultSize: 30, minSize: 25, maxSize: 50, content: <div className="flex h-full min-h-0 flex-col border-l" data-testid="node-editor-agent-panel">{agentPanel}</div> }]
              : []),
          ]}
        />
      ) : (
        main
      )}
    </div>
  );
}
