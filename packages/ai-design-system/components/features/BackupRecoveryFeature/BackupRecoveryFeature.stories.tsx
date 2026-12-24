import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BackupRecoveryFeature } from "./BackupRecoveryFeature";
import { mockLastRunSucceeded, mockSnapshots } from "./BackupRecoveryFeature.mocks";
import { useBackupRecoveryFeatureMock } from "./useBackupRecoveryFeature.mock";

const meta = {
  title: "Features/BackupRecoveryFeature",
  component: BackupRecoveryFeature,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Coordinated Restic backup and staged restore UI for desktop hosts.",
      },
    },
  },
} satisfies Meta<typeof BackupRecoveryFeature>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    mode: "settings",
    localRepoPath: "/Users/demo/Library/Application Support/io.soloz.waypoint.desktop/backup-repo",
    hasRecoverySecret: true,
    schedule: "daily",
    driveConnected: true,
    driveEmail: "user@example.com",
    driveFolderName: "WaypointBackups",
    lastRun: mockLastRunSucceeded,
    snapshots: mockSnapshots,
  },
};

export const Empty: Story = {
  args: {
    mode: "settings",
    localRepoPath: "/Users/demo/Library/Application Support/io.soloz.waypoint.desktop/backup-repo",
    hasRecoverySecret: false,
    schedule: "manual_only",
    driveConnected: false,
    lastRun: null,
  },
};

export const Error: Story = {
  args: {
    mode: "settings",
    hasRecoverySecret: true,
    driveConnected: true,
    driveEmail: "user@example.com",
    driveNeedsReconnect: true,
    error: "Google access was removed. Reconnect Google Drive to continue backing up.",
    lastRun: {
      timestamp: "2026-12-19T12:00:00Z",
      outcome: "failed",
      detail: "Google access was removed.",
    },
  },
};

export const WithStateManagement: Story = {
  render: () => {
    const state = useBackupRecoveryFeatureMock();
    return <BackupRecoveryFeature {...state} />;
  },
};
