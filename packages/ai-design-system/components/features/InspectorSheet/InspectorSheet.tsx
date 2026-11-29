"use client";

import * as React from "react";
import { FileQueue, SideSheet } from "@/components/composites";
import type { IconName } from "@/registry/icons";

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
  /** The inspected transition's lifecycle: its Before, During and After steps */
  groups: InspectorSheetGroup[];
  selectedFileId?: string;
  onFileSelect?: (fileId: string) => void;
  /** Disable click events and selection highlights on the steps */
  disableItemClick?: boolean;
  className?: string;
}

/**
 * InspectorSheet — the inline side sheet that shows the lifecycle of the
 * transition selected on a workflow canvas (copied from Waypoint's flow-builder
 * ContextInspector): its steps grouped Before, During and After.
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
      className={className}
      contentClassName="text-xs gap-4"
    >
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
