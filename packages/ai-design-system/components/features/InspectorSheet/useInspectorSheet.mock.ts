import { useState } from "react";
import type { UseInspectorSheetReturn } from "./useInspectorSheet";
import { mockTransitionGroups, mockTransitionSubtitle, mockTransitionTitle } from "./InspectorSheet.mocks";

/** Simulates a consumer: a selected transition; selecting a step, closing. */
export function useInspectorSheetMock(): UseInspectorSheetReturn {
  const [open, setOpen] = useState(true);
  const [selectedFileId, setSelectedFileId] = useState<string | undefined>();

  return {
    open,
    title: mockTransitionTitle,
    description: mockTransitionSubtitle,
    groups: mockTransitionGroups,
    selectedFileId,
    onClose: () => setOpen(false),
    onFileSelect: setSelectedFileId,
  };
}
