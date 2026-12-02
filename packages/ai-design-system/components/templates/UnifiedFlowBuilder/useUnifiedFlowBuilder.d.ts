/**
 * Hook Contract for UnifiedFlowBuilder
 *
 * Consuming applications implement this interface: they compile the business
 * (its ontology, workflows and packs) into laid-out graphs, answer every place
 * the viewer moves to with what the inspector shows, and run the conversation
 * in which agents propose changes and ask for approval. Approving submits the
 * change set; the graphs change only when the revision is compiled and released.
 * The design system provides a mock (useUnifiedFlowBuilder.mock.ts).
 */
import type { RefinementMessage, ActionRequest } from "@/components/features/ChatPanel";
import type { NodeEditorStatus } from "@/components/features/NodeEditor";
import type { FlowGraph, TwinInspection, TwinPlace } from "./UnifiedFlowBuilder";

export interface UseUnifiedFlowBuilderReturn {
  // State
  businessName: string;
  ontology: FlowGraph;
  workflows: Record<string, FlowGraph>;
  packs: Record<string, FlowGraph>;
  /** The ontology card the view starts at */
  startAt?: TwinPlace;
  inspection: TwinInspection;
  status?: NodeEditorStatus;
  chatMessages: RefinementMessage[];
  approvalRequest?: ActionRequest;
  isApprovalProcessing?: boolean;

  // Handlers
  onPlaceChange: (place: TwinPlace) => void;
  onApprovalApprove: () => void;
  onApprovalReject: (reason: string) => void;
  onChatSubmit: () => void;
}

/**
 * Hook for the business, its inspections and its conversation.
 * Must be implemented by the consuming application.
 */
export function useUnifiedFlowBuilder(): UseUnifiedFlowBuilderReturn;
