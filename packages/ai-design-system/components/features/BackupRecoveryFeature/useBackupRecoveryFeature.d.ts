export type BackupSchedule = "manual_only" | "daily" | "weekly";
export type BackupRunOutcome = "succeeded" | "skipped_offline" | "failed";

export interface BackupRunRecord {
  timestamp: string;
  outcome: BackupRunOutcome;
  snapshotId?: string | null;
  detail?: string | null;
}

export interface BackupSnapshotItem {
  id: string;
  shortId: string;
  time: string;
  hostname: string;
  tags?: string[] | null;
}

export interface BackupDriveConnectInput {
  clientId: string;
  email?: string;
  tokenJson: string;
}

export interface UseBackupRecoveryFeatureReturn {
  mode: "settings" | "restore";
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

export function useBackupRecoveryFeature(): UseBackupRecoveryFeatureReturn;
