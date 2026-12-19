import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BackupRestoreCard } from "./BackupRestoreCard";

const meta = {
  title: "Composites/BackupRestoreCard",
  component: BackupRestoreCard,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof BackupRestoreCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    snapshots: [
      {
        id: "f6e5d4c3b2a1",
        shortId: "f6e5d4c3",
        time: "2026-12-19T12:30:00Z",
        hostname: "macbook-pro",
      },
    ],
  },
};
