"use client";

import * as React from "react";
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

/** Where the builder is: the workflow's lifecycle, or one of its agent packs. */
export interface FlowNavigation {
  level: "sts" | "agent-pack";
  packId?: string;
}

/** The selected transition's lifecycle, shown in the inspector sheet. */
export interface FlowInspection {
  title: string;
  description?: string;
  icon?: InspectorSheetProps["icon"];
  /** Its steps, grouped Before, During and After */
  groups: InspectorSheetGroup[];
  /** The pack each delegating step opens, by step id */
  stepDelegations?: Record<string, string>;
}

export interface UnifiedFlowBuilderProps {
  /** The workflow's lifecycle: its triggers, states and transitions */
  workflow: FlowGraph;
  /** Each agent pack's DAG, by pack id */
  packs: Record<string, FlowGraph>;
  /** A node was selected (null when the selection clears); the consumer decides what to inspect */
  onNodeSelect?: (node: FlowNode | null) => void;
  /** The selected transition's lifecycle, or null when nothing is inspected */
  inspection?: FlowInspection | null;
  onNavigationChange?: (navigation: FlowNavigation) => void;
  /** Live status of the run, per node */
  nodeStatuses?: NodeEditorProps["nodeStatuses"];
  status?: NodeEditorStatus;
  className?: string;
}

/**
 * UnifiedFlowBuilder — a workflow's lifecycle and the agent packs it delegates
 * to (copied from Waypoint's flow-builder STS and Agent Pack levels). Clicking a
 * transition shows its lifecycle in the inspector sheet; selecting a step that
 * sends to a pack opens the pack's DAG, and only that; the breadcrumbs go back.
 */
export function UnifiedFlowBuilder({
  workflow,
  packs,
  onNodeSelect,
  inspection,
  onNavigationChange,
  nodeStatuses,
  status,
  className,
}: UnifiedFlowBuilderProps) {
  const [packId, setPackId] = React.useState<string | null>(null);
  const [selectedStepId, setSelectedStepId] = React.useState<string | undefined>();
  const pack = packId ? packs[packId] : undefined;
  const graph = pack ?? workflow;

  const breadcrumbs = React.useMemo(
    () => [
      { id: "workflow", label: workflow.name },
      ...(pack && packId ? [{ id: `pack-${packId}`, label: `${pack.name} (Pack)` }] : []),
    ],
    [workflow.name, pack, packId]
  );

  const navigate = React.useCallback(
    (next: string | null) => {
      setPackId(next);
      setSelectedStepId(undefined);
      onNodeSelect?.(null);
      onNavigationChange?.(next ? { level: "agent-pack", packId: next } : { level: "sts" });
    },
    [onNodeSelect, onNavigationChange]
  );

  return (
    <div className={className ?? "relative h-screen w-full overflow-hidden"} data-testid="unified-flow-builder">
      <NodeEditor
        breadcrumbs={breadcrumbs}
        onBreadcrumbSelect={(index) => {
          if (index === 0) navigate(null);
        }}
        workflowName={graph.name}
        hideWorkflowName={true}
        nodes={graph.nodes}
        edges={graph.edges}
        nodeStatuses={nodeStatuses}
        status={status}
        onNodeClick={(_event, node) => {
          setSelectedStepId(undefined);
          onNodeSelect?.(node);
        }}
        onEdgeClick={() => {
          setSelectedStepId(undefined);
          onNodeSelect?.(null);
        }}
        hideDefaultActions={true}
        showMinimap={false}
        interactive={false}
        className="h-full w-full"
        fitViewSignal={packId ?? "workflow"}
      />
      <InspectorSheet
        open={Boolean(inspection)}
        onClose={() => {
          setSelectedStepId(undefined);
          onNodeSelect?.(null);
        }}
        title={inspection?.title ?? ""}
        description={inspection?.description}
        icon={inspection?.icon}
        groups={inspection?.groups ?? []}
        selectedFileId={selectedStepId}
        onFileSelect={(stepId) => {
          setSelectedStepId(stepId);
          const delegated = inspection?.stepDelegations?.[stepId];
          if (delegated && packs[delegated]) navigate(delegated);
        }}
        disableItemClick={!Object.keys(inspection?.stepDelegations ?? {}).length}
      />
    </div>
  );
}
