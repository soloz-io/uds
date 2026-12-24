"use client";

import * as React from "react";
import { BackupRecoveryBlock } from "@/components/blocks/BackupRecoveryBlock";
import { BackupRestoreDialog } from "@/components/composites/BackupRestoreDialog";
import type {
  BackupRunRecord,
  BackupSchedule,
  BackupSnapshotItem,
} from "./useBackupRecoveryFeature.d";

export interface BackupRecoveryFeatureProps {
  /** Backup settings as a page section, or the restore dialog. */
  mode?: "settings" | "restore";
  /** Restore only: whether the dialog is open. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Restore only: what the restore replaces, such as "Local VM". */
  targetName?: string;
  localRepoPath?: string;
  hasRecoverySecret?: boolean;
  oneTimeSecret?: string | null;
  secretConfirmed?: boolean;
  schedule?: BackupSchedule;
  driveConnected?: boolean;
  driveEmail?: string | null;
  driveFolderName?: string;
  driveNeedsReconnect?: boolean;
  driveConnecting?: boolean;
  lastRun?: BackupRunRecord | null;
  snapshots?: BackupSnapshotItem[] | null;
  selectedSnapshotId?: string;
  busy?: boolean;
  backingUp?: boolean;
  restoring?: boolean;
  error?: string | null;
  info?: string | null;
  className?: string;
  onSetupSecret?: () => void;
  onConfirmSecret?: () => void;
  onRotateSecret?: () => void;
  onScheduleChange?: (schedule: BackupSchedule) => void;
  onConnectDrive?: () => void;
  onCancelConnectDrive?: () => void;
  onDisconnectDrive?: () => void;
  onRunBackup?: () => void;
  onLoadSnapshots?: (recoverySecret: string) => void;
  onSelectSnapshot?: (snapshotId: string) => void;
  onRestoreSnapshot?: (snapshotId: string, recoverySecret: string) => void;
}

/**
 * BackupRecoveryFeature
 *
 * Backup settings (BackupRecoveryBlock), or restoring one (BackupRestoreDialog).
 */
export function BackupRecoveryFeature({
  mode = "settings",
  open = false,
  onOpenChange,
  targetName,
  snapshots,
  selectedSnapshotId,
  restoring,
  onLoadSnapshots,
  onSelectSnapshot,
  onRestoreSnapshot,
  ...settings
}: BackupRecoveryFeatureProps) {
  if (mode === "settings") return <BackupRecoveryBlock {...settings} />;
  return (
    <BackupRestoreDialog
      open={open}
      onOpenChange={(next) => onOpenChange?.(next)}
      targetName={targetName}
      driveConnected={settings.driveConnected}
      driveEmail={settings.driveEmail}
      driveNeedsReconnect={settings.driveNeedsReconnect}
      driveConnecting={settings.driveConnecting}
      snapshots={snapshots}
      selectedSnapshotId={selectedSnapshotId}
      busy={settings.busy}
      restoring={restoring}
      error={settings.error}
      className={settings.className}
      onConnectDrive={settings.onConnectDrive}
      onCancelConnectDrive={settings.onCancelConnectDrive}
      onDisconnectDrive={settings.onDisconnectDrive}
      onLoadSnapshots={onLoadSnapshots}
      onSelectSnapshot={onSelectSnapshot}
      onRestoreSnapshot={onRestoreSnapshot}
    />
  );
}
