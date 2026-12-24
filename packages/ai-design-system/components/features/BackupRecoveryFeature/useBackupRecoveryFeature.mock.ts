"use client";

import * as React from "react";
import {
  mockLastRunSucceeded,
  mockSnapshots,
} from "./BackupRecoveryFeature.mocks";
import type {
  BackupSchedule,
  UseBackupRecoveryFeatureReturn,
} from "./useBackupRecoveryFeature.d";

export function useBackupRecoveryFeatureMock(): UseBackupRecoveryFeatureReturn {
  const [hasRecoverySecret, setHasRecoverySecret] = React.useState(false);
  const [oneTimeSecret, setOneTimeSecret] = React.useState<string | null>(null);
  const [secretConfirmed, setSecretConfirmed] = React.useState(false);
  const [schedule, setSchedule] = React.useState<BackupSchedule>("daily");
  const [driveConnected, setDriveConnected] = React.useState(false);
  const [driveEmail, setDriveEmail] = React.useState<string | null>(null);
  const [lastRun, setLastRun] = React.useState(mockLastRunSucceeded);
  const [info, setInfo] = React.useState<string | null>(null);

  return {
    mode: "settings",
    localRepoPath: "/Users/demo/Library/Application Support/io.soloz.waypoint.desktop/backup-repo",
    hasRecoverySecret,
    oneTimeSecret,
    secretConfirmed,
    schedule,
    driveConnected,
    driveEmail,
    driveFolderName: "WaypointBackups",
    lastRun,
    snapshots: mockSnapshots,
    info,
    onSetupSecret: () => {
      setHasRecoverySecret(true);
      setOneTimeSecret("wpbk-mock-9f8e7d6c5b4a3210-fedcba9876543210");
      setSecretConfirmed(false);
    },
    onConfirmSecret: () => setSecretConfirmed(true),
    onRotateSecret: () => {
      setOneTimeSecret("wpbk-rotated-1122334455667788-99aabbccddeeff00");
      setSecretConfirmed(false);
      setInfo("Recovery secret rotated across local and remote repositories.");
    },
    onScheduleChange: (next) => setSchedule(next),
    onConnectDrive: () => {
      setDriveConnected(true);
      setDriveEmail("user@example.com");
      setInfo("Google Drive connected.");
    },
    onCancelConnectDrive: () => setInfo(null),
    onDisconnectDrive: () => {
      setDriveConnected(false);
      setDriveEmail(null);
    },
    onRunBackup: () => {
      setLastRun({
        timestamp: new Date().toISOString(),
        outcome: "succeeded",
        snapshotId: "99aabbcc",
      });
      setInfo("Backup committed (99aabbcc).");
    },
  };
}
