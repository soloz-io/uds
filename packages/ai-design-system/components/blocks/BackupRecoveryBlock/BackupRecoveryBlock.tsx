"use client";

import * as React from "react";
import { BackupRestoreCard } from "@/components/composites/BackupRestoreCard";
import { BackupScheduleCard } from "@/components/composites/BackupScheduleCard";
import { CloudDriveCard } from "@/components/composites/CloudDriveCard";
import { RecoverySecretCard } from "@/components/composites/RecoverySecretCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/primitives/Alert";
import { cn } from "@/lib/utils";
import type {
  BackupDriveConnectInput,
  BackupRunRecord,
  BackupSchedule,
  BackupSnapshotItem,
} from "@/components/features/BackupRecoveryFeature/useBackupRecoveryFeature.d";

export interface BackupRecoveryBlockProps {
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
 * BackupRecoveryBlock
 *
 * Composes RecoverySecretCard, CloudDriveCard, BackupScheduleCard, and BackupRestoreCard
 * composites into a complete self-contained backup & recovery section.
 */
export function BackupRecoveryBlock({
  mode = "settings",
  localRepoPath,
  hasRecoverySecret = false,
  oneTimeSecret = null,
  secretConfirmed = false,
  schedule = "manual_only",
  driveConnected = false,
  driveEmail = null,
  driveFolderName = "WaypointBackups",
  oauthClientId = "",
  lastRun = null,
  snapshots = null,
  selectedSnapshotId = "",
  busy = false,
  error = null,
  info = null,
  className,
  onSetupSecret,
  onConfirmSecret,
  onRotateSecret,
  onScheduleChange,
  onConnectDrive,
  onDisconnectDrive,
  onRunBackup,
  onLoadSnapshots,
  onSelectSnapshot,
  onRestoreSnapshot,
}: BackupRecoveryBlockProps) {
  if (mode === "restore") {
    return (
      <div className={cn("mx-auto flex w-full max-w-2xl flex-col gap-4", className)}>
        {error && (
          <Alert variant="destructive">
            <AlertTitle>Restore Error</AlertTitle>
            <AlertDescription className="break-all text-xs">{error}</AlertDescription>
          </Alert>
        )}
        {info && (
          <Alert>
            <AlertTitle>Restore Status</AlertTitle>
            <AlertDescription className="text-xs">{info}</AlertDescription>
          </Alert>
        )}
        <BackupRestoreCard
          snapshots={snapshots}
          selectedSnapshotId={selectedSnapshotId}
          busy={busy}
          onLoadSnapshots={onLoadSnapshots}
          onSelectSnapshot={onSelectSnapshot}
          onRestoreSnapshot={onRestoreSnapshot}
        />
      </div>
    );
  }

  return (
    <div className={cn("mx-auto flex w-full max-w-2xl flex-col gap-5", className)}>
      <div>
        <h1 className="text-lg font-semibold">Backup &amp; Recovery</h1>
        <p className="text-xs text-muted-foreground">
          Coordinated Restic snapshots of PostgreSQL, VersityGW S3, and durable VM state.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Backup Error</AlertTitle>
          <AlertDescription className="break-all text-xs">{error}</AlertDescription>
        </Alert>
      )}
      {info && (
        <Alert>
          <AlertTitle>Status</AlertTitle>
          <AlertDescription className="text-xs">{info}</AlertDescription>
        </Alert>
      )}

      <RecoverySecretCard
        hasRecoverySecret={hasRecoverySecret}
        oneTimeSecret={oneTimeSecret}
        secretConfirmed={secretConfirmed}
        busy={busy}
        onSetupSecret={onSetupSecret}
        onConfirmSecret={onConfirmSecret}
        onRotateSecret={onRotateSecret}
      />
      <CloudDriveCard
        driveConnected={driveConnected}
        driveEmail={driveEmail}
        driveFolderName={driveFolderName}
        oauthClientId={oauthClientId}
        busy={busy}
        onConnectDrive={onConnectDrive}
        onDisconnectDrive={onDisconnectDrive}
      />
      <BackupScheduleCard
        localRepoPath={localRepoPath}
        hasRecoverySecret={hasRecoverySecret}
        schedule={schedule}
        lastRun={lastRun}
        busy={busy}
        onScheduleChange={onScheduleChange}
        onRunBackup={onRunBackup}
      />
    </div>
  );
}
