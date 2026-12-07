import type { Meta, StoryObj } from "@storybook/react"
import * as React from "react"
import { DatasetsFeature } from "./DatasetsFeature"
import { mockDatasetSummaries } from "./DatasetsFeature.mocks"
import { useDatasetsFeatureMock } from "./useDatasetsFeature.mock"

/**
 * DatasetsFeature
 *
 * The pack's behavior datasets: the list, and one dataset with its examples
 * (input, reference output), Run baseline / Run improved, each run per example
 * with a column per evaluator, and baseline vs improved with Approve result.
 */
const meta = {
  title: "Features/DatasetsFeature",
  component: DatasetsFeature,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <div className="h-screen w-full">
      <DatasetsFeature {...args} />
    </div>
  ),
} satisfies Meta<typeof DatasetsFeature>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { datasets: mockDatasetSummaries },
}

export const Empty: Story = {
  args: { datasets: [] },
}

export const Error: Story = {
  args: { datasets: [], error: "The datasets could not be loaded: the SDK is unreachable." },
}

export const WithStateManagement: Story = {
  render: () => {
    const state = useDatasetsFeatureMock()
    return <DatasetsFeature {...state} className="h-[100dvh]" />
  },
}
