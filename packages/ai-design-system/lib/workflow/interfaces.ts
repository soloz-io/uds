import type { Connection, EdgeChange, Node, NodeChange, OnConnectStartParams } from "@xyflow/react";
import type React from "react";
import type { StateNodeData } from "@/components/composites/StateNode";
import type { TransitionNodeData } from "@/components/composites/TransitionNode";
import type { TriggerNodeData } from "@/components/composites/TriggerNode";
import type { SystemNodeData } from "@/components/composites/SystemNode";
import type { OrchestratorNodeData } from "@/components/composites/OrchestratorNode";
import type { SpecialistNodeData } from "@/components/composites/SpecialistNode";
import type { SpatialContainerNodeData } from "@/components/composites/SpatialContainerNode";
import type { DevicePreviewNodeData } from "@/components/composites/DevicePreviewNode";
import type { AgentAnnotationNodeData } from "@/components/composites/AgentAnnotation";
import type { GroupNodeData } from "@/components/composites/GroupNode";

export type WorkflowNodeData =
  | StateNodeData
  | TransitionNodeData
  | TriggerNodeData
  | SystemNodeData
  | OrchestratorNodeData
  | SpecialistNodeData
  | SpatialContainerNodeData
  | DevicePreviewNodeData
  | AgentAnnotationNodeData
  | GroupNodeData;
export type WorkflowNode = Node<WorkflowNodeData>;

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  type?: string;
  /** Shown on the edge: a branch outcome ("approve", "reject") when the workflow names one. */
  label?: string;
  /** Edge data; `route` holds the bend points the layout computed, in canvas coordinates. */
  data?: { route?: Array<{ x: number; y: number }> } & Record<string, unknown>;
}

export interface WorkflowCanvasProps {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  onNodesChange?: (changes: NodeChange[]) => void;
  onEdgesChange?: (changes: EdgeChange[]) => void;
  onConnect?: (connection: Connection) => void;
  onConnectStart?: (event: MouseEvent | TouchEvent, params: OnConnectStartParams) => void;
  onConnectEnd?: (event: MouseEvent | TouchEvent) => void;
  onPaneClick?: () => void;
  onNodeClick?: (event: React.MouseEvent, node: WorkflowNode) => void;
  /** An explicit open action on a node (double-click), distinct from selecting it */
  onNodeDoubleClick?: (event: React.MouseEvent, node: WorkflowNode) => void;
  onEdgeClick?: (event: React.MouseEvent, edge: WorkflowEdge) => void;
  showMinimap?: boolean;
  interactive?: boolean;
  panOnDrag?: boolean | number[];
  selectionOnDrag?: boolean;
  topLeft?: React.ReactNode;
  topRight?: React.ReactNode;
  topCenter?: React.ReactNode;
  /** Graph context identity (e.g. level, release, or route). Changing it resets auto-fit framing. */
  fitViewSignal?: string | number;
  /** Focused or selected node id to keep visually anchored if layout shifts while manually zoomed in. */
  anchorNodeId?: string;
  className?: string;
}
