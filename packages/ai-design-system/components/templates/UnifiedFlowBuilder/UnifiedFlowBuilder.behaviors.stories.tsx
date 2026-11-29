import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";
import { UnifiedFlowBuilder } from "./UnifiedFlowBuilder";
import { mockInspection, mockPacks, mockWorkflow } from "./UnifiedFlowBuilder.mocks";

const meta: Meta<typeof UnifiedFlowBuilder> = {
  title: "Templates/UnifiedFlowBuilder/Behaviors",
  component: UnifiedFlowBuilder,
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/** Selecting the delegating step opens the pack's DAG; its breadcrumb leads back. */
export const BehaviorStepOpensPack: Story = {
  name: "Behavior: Step Opens Pack",
  args: {
    workflow: mockWorkflow,
    packs: mockPacks,
    inspection: mockInspection,
    onNodeSelect: fn(),
    onNavigationChange: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: /Reasoning/ }));
    await expect(args.onNavigationChange).toHaveBeenCalledWith({ level: "agent-pack", packId: "business-builders" });
    await expect(await canvas.findByText("business-builders (Pack)")).toBeInTheDocument();

    await userEvent.click(await canvas.findByText("business-builders-workflow"));
    await expect(args.onNavigationChange).toHaveBeenLastCalledWith({ level: "sts" });
  },
};

/** Closing the inspector clears the selection. */
export const BehaviorCloseInspector: Story = {
  name: "Behavior: Close Inspector",
  args: {
    workflow: mockWorkflow,
    packs: mockPacks,
    inspection: mockInspection,
    onNodeSelect: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: /close/i }));
    await expect(args.onNodeSelect).toHaveBeenCalledWith(null);
  },
};
