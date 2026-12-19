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
