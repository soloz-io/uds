import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ConnectionTargetsFeature } from "./ConnectionTargetsFeature";
import { mockApiKeys, mockEmulators } from "./ConnectionTargetsFeature.mocks";

const meta = {
  title: "Features/ConnectionTargetsFeature/Behaviors",
  component: ConnectionTargetsFeature,
  parameters: { layout: "centered" },
  args: { open: true, onOpenChange: fn(), apiKeys: mockApiKeys },
} satisfies Meta<typeof ConnectionTargetsFeature>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A saved key is cleared from its field. */
export const SaveApiKey: Story = {
  args: { onSaveApiKey: fn(async () => true) },
  play: async ({ args }) => {
    // The dialog renders in a portal, outside the story's canvas.
    const dialog = within(await within(document.body).findByRole("dialog"));
    const input = dialog.getByLabelText("OpenAI API Key");
    await userEvent.type(input, "example-key");
    await userEvent.click(dialog.getByRole("button", { name: "Save OpenAI API Key" }));
    await expect(args.onSaveApiKey).toHaveBeenCalledWith("OPENAI_API_KEY", "example-key");
    await waitFor(() => expect(input).toHaveValue(""));
  },
};

/** A cloud environment is added from its tab. */
export const AddCloudTarget: Story = {
  args: { onSaveCloudTarget: fn() },
  play: async ({ args }) => {
    const dialog = within(await within(document.body).findByRole("dialog"));
    await userEvent.click(dialog.getByRole("tab", { name: "Add Cloud Box" }));
    await userEvent.type(await dialog.findByLabelText("Cloud AgentGateway URL"), "https://waypoint.example.com");
    await userEvent.click(dialog.getByRole("button", { name: /Save & Select Profile/ }));
    await expect(args.onSaveCloudTarget).toHaveBeenCalledWith(
      expect.objectContaining({ cloudUrl: "https://waypoint.example.com" }),
    );
  },
};

/** A running local emulator is picked, never typed. */
export const AddEmulatorTarget: Story = {
  args: { emulators: mockEmulators, onSaveEmulatorTarget: fn() },
  play: async ({ args }) => {
    const dialog = within(await within(document.body).findByRole("dialog"));
    await userEvent.click(dialog.getByRole("tab", { name: "Add Emulator" }));
    await userEvent.click(await dialog.findByRole("combobox", { name: "Local Emulator" }));
    await userEvent.click(await within(document.body).findByRole("option", { name: mockEmulators[0] }));
    await userEvent.click(dialog.getByRole("button", { name: /Save & Select Profile/ }));
    await expect(args.onSaveEmulatorTarget).toHaveBeenCalledWith(mockEmulators[0]);
  },
};
