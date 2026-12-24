import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { ConnectionTargetsDialog } from "./ConnectionTargetsDialog";

/**
 * ConnectionTargetsDialog Composite
 *
 * Stores model API keys, and adds a cloud environment to connect to.
 *
 * ## Accessibility
 * - Every field has a visible label; each Save button names the key it saves
 */
const meta = {
  title: "Composites/ConnectionTargetsDialog",
  component: ConnectionTargetsDialog,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
} satisfies Meta<typeof ConnectionTargetsDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    open: true,
    onOpenChange: fn(),
    apiKeys: [
      { name: "OPENAI_API_KEY", label: "OpenAI API Key", configured: true },
      { name: "ANTHROPIC_API_KEY", label: "Anthropic API Key", configured: false },
    ],
    emulators: ["waypoint-dev"],
    onSaveApiKey: async () => true,
    onSaveCloudTarget: fn(),
    onSaveEmulatorTarget: fn(),
  },
};
