/**
 * Hook Contract for InspectorSheet
 *
 * Consuming applications implement this interface: the transition selected on
 * their canvas, its lifecycle, and what selecting a step does.
 * The design system provides a mock (useInspectorSheet.mock.ts).
 */
import type { InspectorSheetGroup } from "./InspectorSheet";

export interface UseInspectorSheetReturn {
  // State
  open: boolean;
  title: string;
  description?: string;
  groups: InspectorSheetGroup[];
  selectedFileId?: string;

  // Handlers
  onClose: () => void;
  onFileSelect: (fileId: string) => void;
}

/**
 * Hook for the inspected transition.
 * Must be implemented by the consuming application.
 */
export function useInspectorSheet(): UseInspectorSheetReturn;
