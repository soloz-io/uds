"use client";

import {
  ConnectionMode,
  ReactFlowProvider,
  type Connection,
  type Edge as XYFlowEdge,
  type IsValidConnection,
  type Node,
} from "@xyflow/react";
import { useCallback, useRef } from "react";
import { DEFAULT_FIT_VIEW_OPTIONS } from "@/lib/workflow/viewport-controller";
import { useViewportController } from "./ViewportController";
import { Canvas } from "@/components/ai-elements/canvas";
import { Connection as ConnectionLine } from "@/components/ai-elements/connection";
import { Controls } from "@/components/ai-elements/controls";
import { Edge } from "@/components/ai-elements/edge";
import { Panel } from "@/components/ai-elements/panel";
import { StateNode } from "@/components/composites/StateNode";
import { TransitionNode } from "@/components/composites/TransitionNode";
import { TriggerNode } from "@/components/composites/TriggerNode";
import { SystemNode } from "@/components/composites/SystemNode";
import { OrchestratorNode } from "@/components/composites/OrchestratorNode";
import { SpecialistNode } from "@/components/composites/SpecialistNode";
import { SpatialContainerNode } from "@/components/composites/SpatialContainerNode";
import { DevicePreviewNode } from "@/components/composites/DevicePreviewNode";
import { AgentAnnotation } from "@/components/composites/AgentAnnotation";
import { GroupNode } from "@/components/composites/GroupNode";
import type { WorkflowCanvasProps, WorkflowEdge } from "@/lib/workflow/interfaces";
import "@xyflow/react/dist/style.css";

const edgeTypes = {
  straight: Edge.Strict,
  animated: Edge.Animated,
  temporary: Edge.Temporary,
  relationship: Edge.Relationship,
  flow: Edge.Flow,
  association: Edge.Association,
};

const nodeTypes = {
  state: StateNode,
  transition: TransitionNode,
  trigger: TriggerNode,
  system: SystemNode,
  orchestrator: OrchestratorNode,
  specialist: SpecialistNode,
  spatialContainer: SpatialContainerNode,
  devicePreview: DevicePreviewNode,
  agentAnnotation: AgentAnnotation,
  cardGroup: GroupNode,
};

function WorkflowCanvasInner({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onConnectStart,
  onConnectEnd,
  onPaneClick,
  onNodeClick,
  onNodeDoubleClick,
  onEdgeClick,
  interactive = false,
  panOnDrag = false,
  selectionOnDrag,
  topLeft,
  topRight,
  topCenter,
  fitViewSignal,
  anchorNodeId,
  className,
}: WorkflowCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { mode, handleMoveStart, handleUserZoom, handleFitView } = useViewportController({
    containerRef,
    resetKey: fitViewSignal,
    anchorNodeId,
  });

  const isValidConnection = useCallback(
    (connection: Connection | WorkflowEdge) => {
      if (!(connection.source && connection.target)) return false;
      if (connection.source === connection.target) return false;
      return true;
    },
    []
  );

  return (
    <div
      ref={containerRef}
      className={className}
      data-testid="workflow-canvas"
      data-viewport-mode={mode}
      style={{
        width: "100%",
        height: "100%",
      }}
    >
      <Canvas
        showControls={false}
        onMoveStart={handleMoveStart}
        panOnDrag={panOnDrag}
        selectionOnDrag={selectionOnDrag}
        className="bg-background [&_.react-flow\_\_handle]:opacity-0 [&_.react-flow\_\_handle]:pointer-events-none [&_.react-flow\_\_node:hover_.react-flow\_\_handle]:opacity-100 [&_.react-flow\_\_node:hover_.react-flow\_\_handle]:pointer-events-auto [&_.react-flow\_\_node.selected_.react-flow\_\_handle]:opacity-100 [&_.react-flow\_\_node.selected_.react-flow\_\_handle]:pointer-events-auto [&_.react-flow\_\_handle]:transition-opacity [&_.react-flow\_\_handle]:duration-150"
        connectionLineComponent={ConnectionLine}
        connectionMode={ConnectionMode.Strict}
        edges={edges}
        edgeTypes={edgeTypes}
        elementsSelectable={true}
        isValidConnection={isValidConnection as IsValidConnection}
        nodes={nodes}
        nodeTypes={nodeTypes}
        nodesConnectable={interactive}
        nodesDraggable={interactive}
        onConnect={interactive ? onConnect : undefined}
        onConnectEnd={interactive ? onConnectEnd : undefined}
        onConnectStart={interactive ? onConnectStart : undefined}
        onEdgesChange={onEdgesChange}
        onNodesChange={onNodesChange}
        onPaneClick={onPaneClick}
        onNodeClick={onNodeClick as (event: React.MouseEvent, node: Node) => void}
        onNodeDoubleClick={onNodeDoubleClick as ((event: React.MouseEvent, node: Node) => void) | undefined}
        zoomOnDoubleClick={false}
        onEdgeClick={onEdgeClick as (event: React.MouseEvent, edge: XYFlowEdge) => void}
      >
        {(topLeft || topCenter || topRight) && (
          <Panel
            className="!inset-x-0 !top-0 !m-0 flex w-full flex-wrap items-start justify-between gap-2 border-none bg-transparent p-3 pointer-events-none"
            position="top-left"
          >
            <div className="pointer-events-auto flex flex-wrap items-start gap-2">
              {topLeft}
              {topCenter}
            </div>
            {topRight && <div className="pointer-events-auto ml-auto">{topRight}</div>}
          </Panel>
        )}
        <Controls
          className="workflow-controls-panel"
          fitViewOptions={DEFAULT_FIT_VIEW_OPTIONS}
          onZoomIn={handleUserZoom}
          onZoomOut={handleUserZoom}
          onFitView={handleFitView}
        />
      </Canvas>
    </div>
  );
}

export function WorkflowCanvas(props: WorkflowCanvasProps) {
  return (
    <ReactFlowProvider>
      <WorkflowCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
