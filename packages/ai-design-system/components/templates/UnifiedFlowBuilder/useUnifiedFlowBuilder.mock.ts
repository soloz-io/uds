import { useCallback, useState } from "react";
import type { UseUnifiedFlowBuilderReturn } from "./useUnifiedFlowBuilder";
import type { FlowInspection, FlowNode } from "./UnifiedFlowBuilder";
import { mockInspection, mockPacks, mockWorkflow } from "./UnifiedFlowBuilder.mocks";

/** Simulates a consumer: clicking a transition inspects its lifecycle. */
export function useUnifiedFlowBuilderMock(): UseUnifiedFlowBuilderReturn {
  const [inspection, setInspection] = useState<FlowInspection | null>(null);

  const onNodeSelect = useCallback((node: FlowNode | null) => {
    setInspection(node?.type === "transition" ? mockInspection : null);
  }, []);

  return { workflow: mockWorkflow, packs: mockPacks, inspection, onNodeSelect };
}
