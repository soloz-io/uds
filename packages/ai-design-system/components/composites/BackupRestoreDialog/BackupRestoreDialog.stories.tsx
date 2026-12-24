import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { BackupRestoreDialog } from "./BackupRestoreDialog";

/**
 * BackupRestoreDialog Composite
 *
 * Restores a backup onto this computer: choose where the backup is, unlock it with its
 * recovery secret, pick a snapshot.
 *
 * ## Accessibility
 * - Every field has a visible label; the backup location is a labelled group
 * - "Restore Selected Snapshot" stays disabled until a snapshot is chosen
 */
const meta = {
  title: "Composites/BackupRestoreDialog",
  component: BackupRestoreDialog,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: { open: true, onOpenChange: fn() },
} satisfies Meta<typeof BackupRestoreDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Backups listed from a connected Google Drive. */
export const Default: Story = {
  args: {
    driveConnected: true,
    driveEmail: "user@example.com",
    selectedSnapshotId: "f6e5d4c3b2a1",
    snapshots: [
      { id: "f6e5d4c3b2a1", shortId: "f6e5d4c3", time: "2026-12-19T12:30:00Z", hostname: "macbook-pro" },
    ],
  },
};

/** Nothing connected yet. */
export const NotConnected: Story = {};

/** The browser is waiting for the person's approval. */
export const WaitingForApproval: Story = {
  args: { driveConnecting: true, busy: true },
};

/** Long account, computer and error text stays inside the dialog. */
export const LongContent: Story = {
  args: {
    driveConnected: true,
    driveNeedsReconnect: true,
    driveEmail: "a.very.long.account.name.used.for.waypoint.backups@subsidiary.example-company.com",
    error:
      "rclone:gdrive:WaypointBackups/an-unbroken-path-that-is-far-wider-than-the-dialog-it-is-shown-in-and-has-no-spaces could not be read.",
    selectedSnapshotId: "f6e5d4c3b2a1",
    snapshots: [
      {
        id: "f6e5d4c3b2a1",
        shortId: "f6e5d4c3",
        time: "2026-12-19T12:30:00Z",
        hostname: "a-computer-with-a-very-long-network-name.subsidiary.example-company.com",
      },
    ],
  },
};
