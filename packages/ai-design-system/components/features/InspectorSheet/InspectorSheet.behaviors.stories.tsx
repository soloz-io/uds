import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";
import { InspectorSheet } from "./InspectorSheet";
import { mockTransitionGroups, mockTransitionSubtitle, mockTransitionTitle } from "./InspectorSheet.mocks";

const reasoning = mockTransitionGroups.flatMap((g) => g.files).find((f) => f.name === "Reasoning")!.description!;

const meta: Meta<typeof InspectorSheet> = {
  title: "Features/InspectorSheet/Behaviors",
  component: InspectorSheet,
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/** Selecting a step that delegates to a pack reports it. */
export const BehaviorSelectStep: Story = {
  name: "Behavior: Select Step",
  args: {
    open: true,
    onClose: fn(),
    title: mockTransitionTitle,
    description: mockTransitionSubtitle,
    groups: mockTransitionGroups,
    onFileSelect: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByText("Reasoning"));
    await expect(args.onFileSelect).toHaveBeenCalledWith("transition-1-after-0");
  },
};

/** Hovering a step shows its description. */
export const BehaviorHoverShowsDescription: Story = {
  name: "Behavior: Hover Shows Description",
  args: {
    open: true,
    onClose: fn(),
    title: mockTransitionTitle,
    groups: mockTransitionGroups,
    onFileSelect: fn(),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(await canvas.findByText("Reasoning"));
    const body = within(canvasElement.ownerDocument.body);
    await expect((await body.findAllByText(reasoning)).length).toBeGreaterThan(0);
  },
};

/** Closing the sheet asks the consumer to close it. */
export const BehaviorClose: Story = {
  name: "Behavior: Close",
  args: {
    open: true,
    onClose: fn(),
    title: mockTransitionTitle,
    groups: mockTransitionGroups,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: /close/i }));
    await expect(args.onClose).toHaveBeenCalled();
  },
};
