import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { RecoverySecretCard } from "./RecoverySecretCard";

const meta = {
  title: "Composites/RecoverySecretCard",
  component: RecoverySecretCard,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof RecoverySecretCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { hasRecoverySecret: true },
};
