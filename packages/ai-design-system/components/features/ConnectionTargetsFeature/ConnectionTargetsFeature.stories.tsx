import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { ConnectionTargetsFeature } from "./ConnectionTargetsFeature";
import { mockApiKeys } from "./ConnectionTargetsFeature.mocks";
import { useConnectionTargetsFeatureMock } from "./useConnectionTargetsFeature.mock";

const meta = {
  title: "Features/ConnectionTargetsFeature",
  component: ConnectionTargetsFeature,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: "Model API keys and cloud environments for desktop hosts.",
      },
    },
  },
  args: { open: true, onOpenChange: fn(), apiKeys: mockApiKeys },
} satisfies Meta<typeof ConnectionTargetsFeature>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { apiKeys: mockApiKeys.map((k) => ({ ...k, configured: false })) },
};

export const Error: Story = {
  args: { error: "The keychain refused access. Unlock it and save the key again." },
};

const Stateful = () => <ConnectionTargetsFeature {...useConnectionTargetsFeatureMock()} />;

export const WithStateManagement: Story = {
  render: () => <Stateful />,
};
