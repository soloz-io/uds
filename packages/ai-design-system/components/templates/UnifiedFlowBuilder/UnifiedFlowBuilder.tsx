"use client";

import * as React from "react";
import { ChatPanel } from "@/components/features/ChatPanel";
import type { ChatPanelProps, RefinementMessage } from "@/components/features/ChatPanel";
import { InspectorSheet } from "@/components/features/InspectorSheet";
import type { InspectorSheetGroup, InspectorSheetProps } from "@/components/features/InspectorSheet";
import { NodeEditor } from "@/components/features/NodeEditor";
import type { NodeEditorProps, NodeEditorStatus } from "@/components/features/NodeEditor";

export type FlowNode = NonNullable<NodeEditorProps["nodes"]>[number];
export type FlowEdge = NonNullable<NodeEditorProps["edges"]>[number];

/** A graph drawn at one level, laid out by the consumer. */
export interface FlowGraph {
  name: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
}

/** A level of the twin: the business ontology, a workflow's lifecycle, or an agent pack. */
export type TwinLevel = { kind: "ontology" } | { kind: "workflow"; id: string } | { kind: "pack"; id: string };

/** Where the viewer is: a level and, optionally, the node (and the card or row of a group) selected on it. */
export interface TwinPlace {
  level: TwinLevel;
  nodeId?: string;
  rowId?: string;
}

/** What the inspector shows: the selection's facts, or the business's gaps when nothing is selected. */
export interface TwinInspection {
  title: string;
  description?: string;
  icon?: InspectorSheetProps["icon"];
  groups: InspectorSheetGroup[];
  /** Where a row leads, by row id: selecting the row goes there */
  targets?: Record<string, TwinPlace>;
}

export interface UnifiedFlowBuilderProps {
  /** The business's name: the root of the breadcrumbs */
  businessName: string;
  /** The business ontology: groups of kinds of things, a card per concept with its rows; the operating chain and associations as edges */
  ontology: FlowGraph;
  /** Each workflow's lifecycle, by workflow id */
  workflows: Record<string, FlowGraph>;
  /** Each agent pack's DAG, by pack id */
  packs: Record<string, FlowGraph>;
  /** What the inspector shows for the current selection (the gaps when nothing is selected) */
  inspection: TwinInspection;
  /** Where the viewer now is (a level, and what is selected on it). The consumer answers with the inspection */
  onPlaceChange?: (place: TwinPlace) => void;
  /** Controlled breadcrumb trail for URL-synchronized navigation; when omitted, trail state is internal */
  trail?: TwinPlace[];
  /** Invoked whenever the breadcrumb trail changes */
  onTrailChange?: (trail: TwinPlace[]) => void;
  /** Where the viewer starts when uncontrolled; defaults to the ontology with nothing selected */
  initialTrail?: TwinPlace[];
  /**
   * The ontology card the view starts at (e.g. the business). The first view
   * shows it, focused, and the cards one step downstream of it; the rest is
   * revealed on demand. Absent shows every card.
   */
  startAt?: TwinPlace;
  /** The state of the data the canvas shows, e.g. that there is no live data */
  status?: NodeEditorStatus;
  /** Optional centered overlay shown inside the canvas when the active graph has no nodes */
  emptyState?: NodeEditorProps["emptyState"];
  /** Runtime status highlights per node id (applied by NodeEditor on active graphs) */
  nodeStatuses?: NodeEditorProps["nodeStatuses"];
  /** Per-node actions on workflow/pack levels (forwarded to NodeEditor) */
  nodeActions?: NodeEditorProps["nodeActions"];
  /** Extra canvas toolbar action groups (forwarded to NodeEditor) */
  extraActions?: NodeEditorProps["extraActions"];
  /** Version options shown in the top-left selector (forwarded to NodeEditor) */
  versions?: NodeEditorProps["versions"];
  /** Currently selected version id (forwarded to NodeEditor) */
  currentVersionId?: NodeEditorProps["currentVersionId"];
  /** Called when the viewer picks a version in the selector (forwarded to NodeEditor) */
  onVersionSelect?: NodeEditorProps["onVersionSelect"];
  /** Hides NodeEditor's default undo/redo/save actions (defaults to true) */
  hideDefaultActions?: NodeEditorProps["hideDefaultActions"];
  /** Consumer-provided overlay in the canvas top-center (forwarded to NodeEditor) */
  topCenter?: NodeEditorProps["topCenter"];
  /** Pan behavior forwarded to NodeEditor */
  panOnDrag?: NodeEditorProps["panOnDrag"];
  /** Appended to NodeEditor fitViewSignal when external panels or layout sizes change */
  fitViewKey?: string;
  /** Hides breadcrumb navigation in the top-left corner */
  hideBreadcrumbs?: boolean;
  /** Hides the docked inspector sheet (e.g. on canvas-only views) */
  hideInspector?: boolean;
  /** Optional header content rendered at the top of InspectorSheet above inspection groups */
  inspectorSlot?: React.ReactNode;
  /** Called when a clickable inspector row has no navigation target in `inspection.targets` */
  onInspectItemSelect?: (itemId: string) => void;
  /** Hides the docked agent chat panel and its toolbar toggle */
  hideAgentPanel?: boolean;
  /** The agent chat, opened from the canvas toolbar: the agent's conversation, reasoning, tools and proposals */
  chatMessages?: RefinementMessage[];
  /** An approval the agent asks for; it opens the chat. Approving or rejecting it is the only change the viewer can make */
  approvalRequest?: ChatPanelProps["approvalRequest"];
  reviewConfig?: ChatPanelProps["reviewConfig"];
  isApprovalProcessing?: boolean;
  onApprovalApprove?: () => void;
  onApprovalReject?: (reason: string) => void;
  onApprovalEdit?: ChatPanelProps["onApprovalEdit"];
  onChatSubmit?: ChatPanelProps["onSubmit"];
  className?: string;
}

const ROOT: TwinPlace = { level: { kind: "ontology" } };

const sameLevel = (a: TwinLevel, b: TwinLevel) => a.kind === b.kind && ("id" in a ? a.id : "") === ("id" in b ? b.id : "");

type GroupData = {
  type: "cardGroup";
  cards: Array<{ id: string; title: string; sections?: Array<{ rows: Array<{ id: string; label: string }> }> }>;
};

const handleItem = (handle: string | null | undefined) => (handle ? handle.replace(/:(in|out)$/, "") : undefined);

/** Every item of a graph's groups (`<group>|<item>`), and the card it belongs to (`<group>|<card>`). */
function cardIndex(graph: FlowGraph): Map<string, string> {
  const index = new Map<string, string>();
  for (const n of graph.nodes) {
    if (n.type !== "cardGroup") continue;
    for (const card of (n.data as GroupData).cards) {
      const key = `${n.id}|${card.id}`;
      index.set(key, key);
      for (const s of card.sections ?? []) for (const r of s.rows) index.set(`${n.id}|${r.id}`, key);
    }
  }
  return index;
}

/** The edges between cards: which card and item each leaves and enters. */
function cardSteps(graph: FlowGraph, index: Map<string, string>) {
  return graph.edges.flatMap((e) => {
    const fromItem = `${e.source}|${handleItem(e.sourceHandle) ?? ""}`;
    const toItem = `${e.target}|${handleItem(e.targetHandle) ?? ""}`;
    const from = index.get(fromItem);
    const to = index.get(toItem);
    return from && to ? [{ from, fromItem, to, toItem }] : [];
  });
}

type Step = ReturnType<typeof cardSteps>[number];

/** The cards one step from an item (a card or a row): what it leads to, or what leads into it. */
function oneStep(steps: Step[], index: Map<string, string>, itemKey: string, direction: "upstream" | "downstream"): string[] {
  const isCard = index.get(itemKey) === itemKey;
  return direction === "downstream"
    ? steps.filter((s) => (isCard ? s.from === itemKey : s.fromItem === itemKey)).map((s) => s.to)
    : steps.filter((s) => (isCard ? s.to === itemKey : s.toItem === itemKey)).map((s) => s.from);
}

/** Reveals a card and the shortest chain into it from what is shown (upstream first, then downstream). */
function revealPath(shown: Set<string>, steps: Step[], target: string): Set<string> {
  if (shown.has(target) || !shown.size) return new Set([...shown, target]);
  for (const [next, back] of [["from", "to"], ["to", "from"]] as const) {
    const prev = new Map<string, string>([[target, target]]);
    const queue = [target];
    while (queue.length) {
      const card = queue.shift()!;
      if (shown.has(card)) {
        const path = new Set(shown);
        for (let c = card; c !== target; c = prev.get(c)!) path.add(c);
        path.add(target);
        return path;
      }
      for (const s of steps) if (s[back] === card && !prev.has(s[next])) {
        prev.set(s[next], card);
        queue.push(s[next]);
      }
    }
  }
  return new Set([...shown, target]);
}

/** A group item's label, and the card it belongs to when it is a row. */
function itemOf(node: FlowNode | undefined, itemId: string): { label: string; card?: string } | undefined {
  if (!node || node.type !== "cardGroup") return undefined;
  for (const card of (node.data as GroupData).cards) {
    if (card.id === itemId) return { label: card.title };
    for (const s of card.sections ?? []) {
      const row = s.rows.find((r) => r.id === itemId);
      if (row) return { label: row.label, card: card.id };
    }
  }
  return undefined;
}

/**
 * UnifiedFlowBuilder — the business as a live digital twin, read-only. It
 * wires three features: NodeEditor draws every level (the business ontology, a
 * workflow's lifecycle, an agent pack) and highlights the selection's path;
 * InspectorSheet, docked beside it, shows what is selected (or the gaps when
 * nothing is); ChatPanel, opened from the canvas toolbar, is where every change
 * is proposed and approved. The template keeps the trail of places (what the
 * breadcrumbs show, and where an inspector reference leads) and the ontology's
 * view state: which cards are shown and which is focused.
 */
export function UnifiedFlowBuilder({
  businessName,
  ontology,
  workflows,
  packs,
  inspection,
  onPlaceChange,
  trail: controlledTrail,
  onTrailChange,
  initialTrail,
  startAt,
  status,
  emptyState,
  nodeStatuses,
  nodeActions,
  extraActions,
  versions,
  currentVersionId,
  onVersionSelect,
  hideDefaultActions = true,
  topCenter,
  panOnDrag,
  fitViewKey,
  hideBreadcrumbs = false,
  hideInspector = false,
  inspectorSlot,
  onInspectItemSelect,
  hideAgentPanel = false,
  chatMessages,
  approvalRequest,
  reviewConfig,
  isApprovalProcessing,
  onApprovalApprove,
  onApprovalReject,
  onApprovalEdit,
  onChatSubmit,
  className,
}: UnifiedFlowBuilderProps) {
  const [uncontrolledTrail, setUncontrolledTrail] = React.useState<TwinPlace[]>(() =>
    initialTrail?.length ? initialTrail : [ROOT]
  );
  const trail = controlledTrail?.length ? controlledTrail : uncontrolledTrail;
  const current = trail[trail.length - 1]!;
  const level = current.level;

  const graphOf = React.useCallback(
    (l: TwinLevel): FlowGraph | undefined => (l.kind === "ontology" ? ontology : l.kind === "workflow" ? workflows[l.id] : packs[l.id]),
    [ontology, workflows, packs]
  );
  const graph = graphOf(level) ?? ontology;

  // Progressive disclosure on the ontology: what is shown, and the focused card.
  const index = React.useMemo(() => cardIndex(ontology), [ontology]);
  const steps = React.useMemo(() => cardSteps(ontology, index), [ontology, index]);
  const cardKeyOf = React.useCallback((p: TwinPlace) => (p.nodeId && p.rowId ? index.get(`${p.nodeId}|${p.rowId}`) : undefined), [index]);
  const [focus, setFocus] = React.useState<TwinPlace | undefined>(
    () => [...(trail ?? [])].reverse().find((p) => p.level.kind === "ontology" && p.rowId) ?? startAt
  );
  const [revealed, setRevealed] = React.useState<Set<string> | undefined>(() => {
    const start = startAt && cardKeyOf(startAt);
    if (!start) return undefined;
    let shown = new Set([start, ...oneStep(steps, index, start, "downstream")]);
    for (const p of initialTrail ?? []) {
      const card = p.level.kind === "ontology" ? cardKeyOf(p) : undefined;
      if (card) shown = revealPath(shown, steps, card);
    }
    return shown;
  });
  const startCard = startAt ? cardKeyOf(startAt) : undefined;
  const seededStartCardRef = React.useRef<string | undefined>(startCard);
  React.useEffect(() => {
    if (!startCard || startCard === seededStartCardRef.current) return;
    seededStartCardRef.current = startCard;
    let shown = new Set([startCard, ...oneStep(steps, index, startCard, "downstream")]);
    for (const p of trail ?? []) {
      const card = p.level.kind === "ontology" ? cardKeyOf(p) : undefined;
      if (card) shown = revealPath(shown, steps, card);
    }
    setRevealed(shown);
    setFocus((prev) => prev ?? ([...(trail ?? [])].reverse().find((p) => p.level.kind === "ontology" && p.rowId) ?? startAt));
  }, [startCard, steps, index, trail, cardKeyOf, startAt]);
  const reveal = React.useCallback(
    (action: "show" | "hide", nodeId: string, itemId: string) => {
      const item = `${nodeId}|${itemId}`;
      if (action === "show") {
        setRevealed((shown) => (shown ? new Set([...shown, ...oneStep(steps, index, item, "downstream")]) : shown));
        return;
      }
      // ‹ undoes ›: hide what the item leads to, and whatever is shown only through what is hidden.
      setRevealed((shown) => {
        if (!shown) return shown;
        const keep = new Set([index.get(item), startCard].filter(Boolean) as string[]);
        const hidden = new Set(oneStep(steps, index, item, "downstream").filter((c) => shown.has(c) && !keep.has(c)));
        let grew = true;
        while (grew) {
          grew = false;
          for (const card of shown) {
            if (hidden.has(card) || keep.has(card)) continue;
            const feeders = steps.filter((s) => s.to === card && s.from !== card && shown.has(s.from)).map((s) => s.from);
            if (feeders.length && feeders.every((f) => hidden.has(f))) {
              hidden.add(card);
              grew = true;
            }
          }
        }
        return new Set([...shown].filter((c) => !hidden.has(c)));
      });
      setFocus((f) => {
        const focused = f && cardKeyOf(f);
        const stillShown = !focused || focused === index.get(item) || focused === startCard || !oneStep(steps, index, item, "downstream").includes(focused);
        return stillShown ? f : { level: { kind: "ontology" }, nodeId, rowId: index.get(item)!.split("|")[1] };
      });
    },
    [steps, index, startCard, cardKeyOf]
  );

  const go = React.useCallback(
    (next: TwinPlace[]) => {
      if (!controlledTrail) setUncontrolledTrail(next);
      onTrailChange?.(next);
      onPlaceChange?.(next[next.length - 1]!);
    },
    [controlledTrail, onTrailChange, onPlaceChange]
  );

  /** The index of the entry that opened the current level. */
  const levelStart = React.useMemo(() => {
    for (let i = trail.length - 1; i >= 0; i--) if (!trail[i]!.nodeId) return i;
    return 0;
  }, [trail]);

  const [inspectorOpen, setInspectorOpen] = React.useState(true);

  const select = React.useCallback(
    (nodeId: string, rowId?: string) => {
      setInspectorOpen(true);
      const last = trail[trail.length - 1]!;
      // A row of the selected card goes after it: object type, then its action.
      const card = rowId ? itemOf(graph.nodes.find((n) => n.id === nodeId), rowId)?.card : undefined;
      const keepCard = card && last.nodeId === nodeId && last.rowId === card;
      const place = { level, nodeId, rowId };
      if (level.kind === "ontology" && rowId) setFocus(place);
      go([...(keepCard ? trail : trail.slice(0, levelStart + 1)), place]);
    },
    [trail, levelStart, level, go, graph]
  );

  const open = React.useCallback(
    (target: TwinPlace) => {
      setInspectorOpen(true);
      // Following a reference on the ontology reveals the chain into its target, which becomes the focus.
      const card = target.level.kind === "ontology" ? cardKeyOf(target) : undefined;
      if (card) {
        setRevealed((shown) => (shown ? revealPath(shown, steps, card) : shown));
        setFocus(target);
      }
      if (sameLevel(target.level, level)) {
        if (target.nodeId) select(target.nodeId, target.rowId);
        return;
      }
      const opened: TwinPlace[] = [...trail, { level: target.level }];
      go(target.nodeId ? [...opened, target] : opened);
    },
    [level, trail, select, go, cardKeyOf, steps]
  );

  const clear = React.useCallback(() => go(trail.slice(0, levelStart + 1)), [trail, levelStart, go]);
  const closeInspector = React.useCallback(() => {
    setInspectorOpen(false);
    clear();
  }, [clear]);

  const breadcrumbs = React.useMemo(
    () =>
      trail.map((place, i) => {
        const g = graphOf(place.level);
        let label: string;
        if (!place.nodeId) {
          label = place.level.kind === "ontology" ? businessName : place.level.kind === "pack" ? `${g?.name ?? place.level.id} (Pack)` : g?.name ?? place.level.id;
        } else {
          const node = g?.nodes.find((n) => n.id === place.nodeId);
          label = (place.rowId ? itemOf(node, place.rowId)?.label : undefined) ?? String((node?.data as { label?: string } | undefined)?.label ?? place.nodeId);
        }
        return { id: `crumb-${i}`, label };
      }),
    [trail, graphOf, businessName]
  );

  const selectionLabel = breadcrumbs.length > 1 ? breadcrumbs[breadcrumbs.length - 1]!.label : businessName;
  const levelKey = level.kind === "ontology" ? "ontology" : `${level.kind}:${level.id}`;
  const fitSignal = `${levelKey}${fitViewKey ? `-${fitViewKey}` : ""}`;
  const canClickInspectorItem = Boolean(Object.keys(inspection.targets ?? {}).length || onInspectItemSelect);
  const mergedExtraActions = React.useMemo(() => {
    if (hideInspector) return extraActions;
    return [
      ...(extraActions ?? []),
      [
        {
          id: "inspector",
          icon: "info" as const,
          title: inspectorOpen ? "Hide inspector" : "Show inspector",
          active: inspectorOpen,
          onClick: () => setInspectorOpen((wasOpen) => !wasOpen),
        },
      ],
    ];
  }, [hideInspector, extraActions, inspectorOpen]);

  return (
    <NodeEditor
      className={className}
      breadcrumbs={hideBreadcrumbs ? undefined : breadcrumbs}
      onBreadcrumbSelect={hideBreadcrumbs ? undefined : (index) => go(trail.slice(0, index + 1))}
      workflowName={graph.name}
      hideWorkflowName={true}
      nodes={graph.nodes}
      edges={graph.edges}
      status={status}
      emptyState={emptyState}
      nodeStatuses={nodeStatuses}
      nodeActions={level.kind !== "ontology" ? nodeActions : undefined}
      extraActions={mergedExtraActions}
      versions={versions}
      currentVersionId={currentVersionId}
      onVersionSelect={onVersionSelect}
      topCenter={topCenter}
      panOnDrag={panOnDrag}
      selection={current.nodeId ? { nodeId: current.nodeId, rowId: current.rowId } : null}
      revealed={level.kind === "ontology" && revealed ? [...revealed] : undefined}
      focus={level.kind === "ontology" && focus?.nodeId ? { nodeId: focus.nodeId, rowId: focus.rowId } : null}
      onReveal={reveal}
      onNodeClick={(_event, node) => select(node.id)}
      onRowSelect={(nodeId, rowId) => select(nodeId, rowId)}
      onEdgeClick={clear}
      hideDefaultActions={hideDefaultActions}
      showMinimap={false}
      interactive={false}
      fitViewSignal={fitSignal}
      sidePanel={
        hideInspector ? undefined : (
          <InspectorSheet
            open={inspectorOpen}
            onClose={closeInspector}
            title={inspection.title}
            description={inspection.description}
            icon={inspection.icon}
            headerContent={inspectorSlot}
            groups={inspection.groups}
            onFileSelect={(rowId) => {
              const target = inspection.targets?.[rowId];
              if (target) {
                open(target);
                return;
              }
              onInspectItemSelect?.(rowId);
            }}
            disableItemClick={!canClickInspectorItem}
          />
        )
      }
      agentPanel={
        !hideAgentPanel && chatMessages !== undefined ? (
          <ChatPanel
            messages={chatMessages}
            approvalRequest={approvalRequest}
            reviewConfig={reviewConfig ?? { allowedDecisions: ["approve", "reject"] }}
            isApprovalProcessing={isApprovalProcessing}
            onApprovalApprove={onApprovalApprove}
            onApprovalReject={onApprovalReject}
            onApprovalEdit={onApprovalEdit}
            onSubmit={onChatSubmit}
            hideFileChangeActions={true}
            sessionTitle={`Business builders · ${selectionLabel}`}
            placeholder={`Ask about ${selectionLabel}`}
          />
        ) : undefined
      }
      agentPanelAttention={Boolean(!hideAgentPanel && approvalRequest)}
    />
  );
}
