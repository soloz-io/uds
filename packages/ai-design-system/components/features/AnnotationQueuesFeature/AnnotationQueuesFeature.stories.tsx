import type { Meta, StoryObj } from "@storybook/react"
import * as React from "react"
import { AnnotationQueuesFeature } from "./AnnotationQueuesFeature"
import { mockQueueDatasets, mockQueues } from "./AnnotationQueuesFeature.mocks"
import { useAnnotationQueuesFeatureMock } from "./useAnnotationQueuesFeature.mock"

/**
 * AnnotationQueuesFeature
 *
 * The app's annotation queues: the list (name, open items, completed), and one
 * queue's items to label by its rubric, each saved to a dataset with the reply
 * as it should be (the reference output).
 */
const meta = {
  title: "Features/AnnotationQueuesFeature",
  component: AnnotationQueuesFeature,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <div className="h-screen w-full">
      <AnnotationQueuesFeature {...args} />
    </div>
  ),
} satisfies Meta<typeof AnnotationQueuesFeature>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { queues: mockQueues, datasets: mockQueueDatasets },
}

export const Empty: Story = {
  args: { queues: [] },
}

export const Error: Story = {
  args: { queues: [], error: "The annotation queues could not be loaded: the SDK is unreachable." },
}

export const WithStateManagement: Story = {
  render: () => {
    const state = useAnnotationQueuesFeatureMock()
    return <AnnotationQueuesFeature {...state} className="h-[100dvh]" />
  },
}
