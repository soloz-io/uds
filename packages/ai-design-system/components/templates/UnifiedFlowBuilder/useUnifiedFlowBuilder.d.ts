/**
 * Hook Contract for UnifiedFlowBuilder
 *
 * Consuming applications implement this interface: they compile the workflow
 * and its packs into graphs, and build the lifecycle of the transition the
 * viewer selects (Waypoint: compileWorkflowToCanvasGraph,
 * compileAgentPackToCanvasGraph, buildTransitionSpec).
 * The design system provides a mock (useUnifiedFlowBuilder.mock.ts).
 */
import type { FlowGraph, FlowInspection, FlowNode } from "./UnifiedFlowBuilder";

export interface UseUnifiedFlowBuilderReturn {
  // State
  workflow: FlowGraph;
  packs: Record<string, FlowGraph>;
  inspection: FlowInspection | null;

  // Handlers
  onNodeSelect: (node: FlowNode | null) => void;
}

/**
 * Hook for the workflow, its packs and the inspected transition.
 * Must be implemented by the consuming application.
 */
export function useUnifiedFlowBuilder(): UseUnifiedFlowBuilderReturn;
