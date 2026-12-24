import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CloudDriveCard } from "./CloudDriveCard";

const meta = {
  title: "Composites/CloudDriveCard",
  component: CloudDriveCard,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof CloudDriveCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    driveConnected: true,
    driveEmail: "user@example.com",
    driveFolderName: "WaypointBackups",
  },
};

export const NotConnected: Story = {
  args: { driveConnected: false },
};

export const WaitingForApproval: Story = {
  args: { driveConnecting: true, busy: true },
};

export const AccessRemoved: Story = {
  args: { driveConnected: true, driveEmail: "user@example.com", driveNeedsReconnect: true },
};
