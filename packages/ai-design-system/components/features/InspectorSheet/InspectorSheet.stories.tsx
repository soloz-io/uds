import type { Meta, StoryObj } from "@storybook/react";
import { InspectorSheet } from "./InspectorSheet";
import { useInspectorSheetMock } from "./useInspectorSheet.mock";
import { mockTransitionGroups, mockTransitionSubtitle, mockTransitionTitle } from "./InspectorSheet.mocks";

const meta: Meta<typeof InspectorSheet> = {
  title: "Features/InspectorSheet",
  component: InspectorSheet,
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof InspectorSheet>;

/** A selected transition's lifecycle: Before, During, After. */
export const Default: Story = {
  args: {
    open: true,
    onClose: () => {},
    title: mockTransitionTitle,
    description: mockTransitionSubtitle,
    groups: mockTransitionGroups,
  },
};

/** Driven by the mock hook: select a step, close. */
export const WithStateManagement: Story = {
  render: () => {
    const hook = useInspectorSheetMock();
    return (
      <InspectorSheet
        open={hook.open}
        onClose={hook.onClose}
        title={hook.title}
        description={hook.description}
        groups={hook.groups}
        selectedFileId={hook.selectedFileId}
        onFileSelect={hook.onFileSelect}
      />
    );
  },
};
