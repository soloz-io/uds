import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BackupRecoveryBlock } from "./BackupRecoveryBlock";

const meta = {
  title: "Blocks/BackupRecoveryBlock",
  component: BackupRecoveryBlock,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof BackupRecoveryBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    mode: "settings",
    hasRecoverySecret: true,
    driveConnected: true,
    driveEmail: "user@example.com",
    schedule: "daily",
    info: "Backup committed (f6e5d4c3).",
  },
};
