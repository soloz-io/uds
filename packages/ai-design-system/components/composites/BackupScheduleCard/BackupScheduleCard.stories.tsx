import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BackupScheduleCard } from "./BackupScheduleCard";

const meta = {
  title: "Composites/BackupScheduleCard",
  component: BackupScheduleCard,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof BackupScheduleCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    hasRecoverySecret: true,
    schedule: "daily",
    lastRun: {
      timestamp: "2026-12-19T12:30:00Z",
      outcome: "succeeded",
      snapshotId: "f6e5d4c3",
    },
  },
};
