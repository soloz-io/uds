import type {
  BackupRunRecord,
  BackupSnapshotItem,
} from "./useBackupRecoveryFeature.d";

export const mockSnapshots: BackupSnapshotItem[] = [
  {
    id: "a1b2c3d4e5f6",
    shortId: "a1b2c3d4",
    time: "2026-12-19T08:00:00Z",
    hostname: "macbook-pro",
    tags: ["daily"],
  },
  {
    id: "f6e5d4c3b2a1",
    shortId: "f6e5d4c3",
    time: "2026-12-19T12:30:00Z",
    hostname: "macbook-pro",
    tags: ["manual"],
  },
];

export const mockLastRunSucceeded: BackupRunRecord = {
  timestamp: "2026-12-19T12:30:00Z",
  outcome: "succeeded",
  snapshotId: "f6e5d4c3",
  detail: null,
};

export const mockLastRunSkippedOffline: BackupRunRecord = {
  timestamp: "2026-12-19T06:00:00Z",
  outcome: "skipped_offline",
  snapshotId: null,
  detail: "Machine offline during scheduled run",
};
