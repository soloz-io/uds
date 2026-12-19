"use client";

import * as React from "react";
import { BackupRecoveryBlock } from "@/components/blocks/BackupRecoveryBlock";
import type {
  BackupDriveConnectInput,
  BackupRunRecord,
  BackupSchedule,
  BackupSnapshotItem,
} from "./useBackupRecoveryFeature.d";

export interface BackupRecoveryFeatureProps {
  mode?: "settings" | "restore";
  localRepoPath?: string;
  hasRecoverySecret?: boolean;
  oneTimeSecret?: string | null;
  secretConfirmed?: boolean;
  schedule?: BackupSchedule;
  driveConnected?: boolean;
  driveEmail?: string | null;
  driveFolderName?: string;
  oauthClientId?: string | null;
  lastRun?: BackupRunRecord | null;
  snapshots?: BackupSnapshotItem[] | null;
  selectedSnapshotId?: string;
  busy?: boolean;
  error?: string | null;
  info?: string | null;
  className?: string;
  onSetupSecret?: () => void;
  onConfirmSecret?: () => void;
  onRotateSecret?: () => void;
  onScheduleChange?: (schedule: BackupSchedule) => void;
  onConnectDrive?: (input: BackupDriveConnectInput) => void;
  onDisconnectDrive?: () => void;
  onRunBackup?: () => void;
  onLoadSnapshots?: (recoverySecret: string) => void;
  onSelectSnapshot?: (snapshotId: string) => void;
  onRestoreSnapshot?: (snapshotId: string, recoverySecret: string) => void;
}

/**
 * BackupRecoveryFeature
 *
 * Feature entrypoint composing BackupRecoveryBlock (blocks/).
 */
export function BackupRecoveryFeature(props: BackupRecoveryFeatureProps) {
  return <BackupRecoveryBlock {...props} />;
}
