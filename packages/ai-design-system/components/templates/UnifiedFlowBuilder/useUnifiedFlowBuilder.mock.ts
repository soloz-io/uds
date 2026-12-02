import { useCallback, useEffect, useMemo, useState } from "react";
import type { TwinPlace } from "./UnifiedFlowBuilder";
import type { UseUnifiedFlowBuilderReturn } from "./useUnifiedFlowBuilder";
import * as m from "./UnifiedFlowBuilder.mocks";

/**
 * Where the business is in its change cycle: as it is; with a change the agent
 * proposes; approved and waiting to be compiled and released; released; or the
 * proposal rejected.
 */
export type TwinPhase = "baseline" | "proposed" | "pending" | "released" | "rejected";

/** How long the mock takes to "compile and release" an approved change. */
const RELEASE_DELAY_MS = 1500;

const placeKey = (p: TwinPlace) =>
  `${p.level.kind === "ontology" ? "ontology" : `${p.level.kind}:${p.level.id}`}|${p.nodeId ?? ""}|${p.rowId ?? ""}`;

/**
 * Simulates a consumer of the fixture business: answers each place with its
 * inspection (the gaps when nothing is selected), and plays the scripted change
 * cycle. Sending a chat message starts the agent's proposal; approving it waits
 * for "compile and release", then shows the new revision; rejecting it leaves
 * the business unchanged.
 */
export function useUnifiedFlowBuilderMock(initialPhase: TwinPhase = "baseline"): UseUnifiedFlowBuilderReturn {
  const [phase, setPhase] = useState<TwinPhase>(initialPhase);
  const [place, setPlace] = useState<TwinPlace | null>(null);

  useEffect(() => {
    if (phase !== "pending") return;
    const timer = setTimeout(() => setPhase("released"), RELEASE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  const data = useMemo(() => {
    switch (phase) {
      case "proposed":
        return { ontology: m.mockProposedOntology, workflows: m.mockProposedWorkflows, inspections: m.mockProposedInspections, gaps: m.mockReleasedGaps, status: m.mockProposalStatus, messages: m.mockConversation };
      case "pending":
        return { ontology: m.mockProposedOntology, workflows: m.mockProposedWorkflows, inspections: m.mockProposedInspections, gaps: m.mockReleasedGaps, status: m.mockPendingStatus, messages: [...m.mockConversation, m.mockAfterApproval] };
      case "released":
        return { ontology: m.mockReleasedOntology, workflows: m.mockReleasedWorkflows, inspections: m.mockReleasedInspections, gaps: m.mockReleasedGaps, status: m.mockLiveStatus, messages: [...m.mockConversation, m.mockAfterApproval, m.mockAfterRelease] };
      case "rejected":
        return { ontology: m.mockOntology, workflows: m.mockWorkflows, inspections: m.mockInspections, gaps: m.mockGaps, status: m.mockLiveStatus, messages: [...m.mockConversation, m.mockAfterRejection] };
      default:
        return { ontology: m.mockOntology, workflows: m.mockWorkflows, inspections: m.mockInspections, gaps: m.mockGaps, status: m.mockLiveStatus, messages: [] };
    }
  }, [phase]);

  const inspection = (place?.nodeId && data.inspections[placeKey(place)]) || data.gaps;

  const onPlaceChange = useCallback((next: TwinPlace) => setPlace(next), []);
  const onApprovalApprove = useCallback(() => setPhase("pending"), []);
  const onApprovalReject = useCallback(() => setPhase("rejected"), []);
  const onChatSubmit = useCallback(() => setPhase((p) => (p === "baseline" ? "proposed" : p)), []);

  return {
    businessName: m.mockBusinessName,
    startAt: m.mockStartAt,
    ontology: data.ontology,
    workflows: data.workflows,
    packs: phase === "released" ? m.mockReleasedPacks : m.mockPacks,
    inspection,
    status: data.status,
    chatMessages: data.messages,
    approvalRequest: phase === "proposed" ? m.mockApprovalRequest : undefined,
    isApprovalProcessing: false,
    onPlaceChange,
    onApprovalApprove,
    onApprovalReject,
    onChatSubmit,
  };
}
