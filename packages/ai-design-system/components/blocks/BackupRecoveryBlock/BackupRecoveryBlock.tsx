"use client";

import * as React from "react";
import { BackupScheduleCard } from "@/components/composites/BackupScheduleCard";
import { CloudDriveCard } from "@/components/composites/CloudDriveCard";
import { RecoverySecretCard } from "@/components/composites/RecoverySecretCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/primitives/Alert";
import { cn } from "@/lib/utils";
import type {
  BackupRunRecord,
  BackupSchedule,
} from "@/components/features/BackupRecoveryFeature/useBackupRecoveryFeature.d";

export interface BackupRecoveryBlockProps {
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
  busy?: boolean;
  backingUp?: boolean;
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
}

/**
 * BackupRecoveryBlock
 *
 * Composes RecoverySecretCard, CloudDriveCard, and BackupScheduleCard
 * composites into a complete self-contained backup & recovery section.
 */
export function BackupRecoveryBlock({
  localRepoPath,
  hasRecoverySecret = false,
  oneTimeSecret = null,
  secretConfirmed = false,
  schedule = "manual_only",
  driveConnected = false,
  driveEmail = null,
  driveFolderName = "WaypointBackups",
  driveNeedsReconnect = false,
  driveConnecting = false,
  lastRun = null,
  busy = false,
  backingUp = false,
  error = null,
  info = null,
  className,
  onSetupSecret,
  onConfirmSecret,
  onRotateSecret,
  onScheduleChange,
  onConnectDrive,
  onCancelConnectDrive,
  onDisconnectDrive,
  onRunBackup,
}: BackupRecoveryBlockProps) {
  return (
    <section className={cn("mx-auto flex w-full max-w-4xl flex-col gap-3", className)}>
      <div>
        <h2 className="text-base font-semibold tracking-tight text-foreground">Backup</h2>
        <p className="text-sm text-muted-foreground">
          Encrypted copies of everything Waypoint keeps on this computer, across all your projects.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Backup Error</AlertTitle>
          <AlertDescription className="break-words">{error}</AlertDescription>
        </Alert>
      )}
      {info && (
        <Alert>
          <AlertTitle>Status</AlertTitle>
          <AlertDescription>{info}</AlertDescription>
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
        driveNeedsReconnect={driveNeedsReconnect}
        driveConnecting={driveConnecting}
        busy={busy}
        onConnectDrive={onConnectDrive}
        onCancelConnectDrive={onCancelConnectDrive}
        onDisconnectDrive={onDisconnectDrive}
      />
      <BackupScheduleCard
        localRepoPath={localRepoPath}
        hasRecoverySecret={hasRecoverySecret}
        schedule={schedule}
        lastRun={lastRun}
        busy={busy}
        backingUp={backingUp}
        onScheduleChange={onScheduleChange}
        onRunBackup={onRunBackup}
      />
    </section>
  );
}
