"use client";

import * as React from "react";
import { FileQueue, SideSheet } from "@/components/composites";
import type { IconName } from "@/registry/icons";
import { cn } from "@/lib/utils";

/** Docks the sheet in the layout as a full-height panel instead of floating over the canvas. */
const DOCKED = "static inset-auto h-screen max-h-full w-90 max-w-none shrink-0 rounded-none border-0 border-l shadow-none";

export interface InspectorSheetFile {
  id: string;
  /** File name (shown as label) */
  name: string;
  /** File path prefix (shown as secondary info) */
  path?: string;
  icon?: IconName;
  iconColor?: string;
  /** Set false to disable click events and hover/selection highlight on this item */
  clickable?: boolean;
  /** The step's description, shown while it is hovered */
  description?: string;
}

export interface InspectorSheetGroup {
  id: string;
  title: string;
  icon?: IconName;
  iconColor?: string;
  files: InspectorSheetFile[];
  defaultOpen?: boolean;
}

export interface InspectorSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  icon?: IconName;
  /** What the inspected item shows, in groups: a transition's Before, During and After steps, or a concept's facts */
  groups: InspectorSheetGroup[];
  selectedFileId?: string;
  onFileSelect?: (fileId: string) => void;
  /** Disable click events and selection highlights on the rows */
  disableItemClick?: boolean;
  /** Optional header content rendered above the grouped items (e.g. a pending approval banner) */
  headerContent?: React.ReactNode;
  className?: string;
}

/**
 * InspectorSheet — the inspector panel docked beside a canvas: what the
 * selected item is, in groups of rows (for a transition, its steps grouped
 * Before, During and After, as Waypoint's flow-builder ContextInspector shows
 * them). Read-only: selecting a row reports it; the consumer decides what it
 * opens.
 */
export function InspectorSheet({
  open,
  onClose,
  title,
  description,
  icon,
  groups,
  selectedFileId,
  onFileSelect,
  disableItemClick = false,
  headerContent,
  className,
}: InspectorSheetProps) {
  const fileById = React.useMemo(
    () => new Map(groups.flatMap((group) => group.files.map((file) => [file.id, file] as const))),
    [groups]
  );

  const handleFileSelect = React.useCallback(
    (fileId: string) => {
      if (disableItemClick) return;
      if (fileById.get(fileId)?.clickable === false) return;
      onFileSelect?.(fileId);
    },
    [disableItemClick, fileById, onFileSelect]
  );

  return (
    <SideSheet
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      inline={true}
      side="right"
      size="md"
      showCloseButton={true}
      icon={icon}
      title={title}
      description={description}
      className={cn(DOCKED, className)}
      contentClassName="text-xs gap-4"
    >
      {headerContent}
      {groups.length > 0 && (
        <FileQueue
          groups={groups}
          selectedFileId={disableItemClick ? undefined : selectedFileId}
          onFileSelect={disableItemClick ? undefined : handleFileSelect}
        />
      )}
    </SideSheet>
  );
}
