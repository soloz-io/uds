import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { BackupRecoveryFeature } from "./BackupRecoveryFeature";
import { mockLastRunSkippedOffline, mockSnapshots } from "./BackupRecoveryFeature.mocks";

const meta = {
  title: "Features/BackupRecoveryFeature/Behaviors",
  component: BackupRecoveryFeature,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof BackupRecoveryFeature>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OneTimeSecretReveal: Story = {
  args: {
    mode: "settings",
    hasRecoverySecret: true,
    oneTimeSecret: "wpbk-1234567890abcdef-fedcba0987654321",
    secretConfirmed: false,
    onConfirmSecret: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Save Your Recovery Secret Now/i)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /I Have Saved This Recovery Secret/i }));
    await waitFor(() => expect(args.onConfirmSecret).toHaveBeenCalled());
  },
};

export const OfflineSkippedStatus: Story = {
  args: {
    mode: "settings",
    hasRecoverySecret: true,
    schedule: "daily",
    lastRun: mockLastRunSkippedOffline,
  },
};

export const RestoreFlow: Story = {
  args: {
    mode: "restore",
    snapshots: mockSnapshots,
    selectedSnapshotId: mockSnapshots[1].id,
    onLoadSnapshots: fn(),
    onRestoreSnapshot: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText(/Recovery Secret/i);
    await userEvent.type(input, "wpbk-test-secret");
    await userEvent.click(canvas.getByRole("button", { name: /List Restic Snapshots/i }));
    await waitFor(() => expect(args.onLoadSnapshots).toHaveBeenCalledWith("wpbk-test-secret"));
    await userEvent.click(canvas.getByRole("button", { name: /Restore Selected Snapshot/i }));
    await waitFor(() =>
      expect(args.onRestoreSnapshot).toHaveBeenCalledWith(mockSnapshots[1].id, "wpbk-test-secret"),
    );
  },
};
