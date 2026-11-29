import type { Meta, StoryObj } from "@storybook/react";
import { UnifiedFlowBuilder } from "./UnifiedFlowBuilder";
import { useUnifiedFlowBuilderMock } from "./useUnifiedFlowBuilder.mock";
import { mockInspection, mockPacks, mockWorkflow } from "./UnifiedFlowBuilder.mocks";

const meta: Meta<typeof UnifiedFlowBuilder> = {
  title: "Templates/UnifiedFlowBuilder",
  component: UnifiedFlowBuilder,
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof UnifiedFlowBuilder>;

/** The workflow's lifecycle. */
export const Default: Story = {
  args: {
    workflow: mockWorkflow,
    packs: mockPacks,
  },
};

/** The "business-builders" transition selected: its lifecycle in the inspector sheet. */
export const WithInspection: Story = {
  args: {
    workflow: mockWorkflow,
    packs: mockPacks,
    inspection: mockInspection,
  },
};

/** Driven by the mock hook: click "business-builders", then its "Reasoning" step to open the pack's DAG. */
export const WithStateManagement: Story = {
  render: () => {
    const hook = useUnifiedFlowBuilderMock();
    return (
      <UnifiedFlowBuilder
        workflow={hook.workflow}
        packs={hook.packs}
        inspection={hook.inspection}
        onNodeSelect={hook.onNodeSelect}
      />
    );
  },
};
