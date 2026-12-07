import type { Meta, StoryObj } from "@storybook/react"
import * as React from "react"
import { expect, fn, userEvent, within } from "@storybook/test"
import { AnnotationQueuesFeature } from "./AnnotationQueuesFeature"
import { mockPacks, mockQueue, mockQueueDatasets, mockQueues } from "./AnnotationQueuesFeature.mocks"

const meta = {
  title: "Features/AnnotationQueuesFeature/Behaviors",
  component: AnnotationQueuesFeature,
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <div className="h-screen w-full">
      <AnnotationQueuesFeature {...args} />
    </div>
  ),
} satisfies Meta<typeof AnnotationQueuesFeature>

export default meta
type Story = StoryObj<typeof meta>

/** Clicking a queue opens it. */
export const OpenQueue: Story = {
  args: { queues: mockQueues, onOpenQueue: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByText("writes-only-business"))
    await expect(args.onOpenQueue).toHaveBeenCalledWith("aq_writes")
  },
}

/** An open queue starts on its first item to label; pass records the feedback. */
export const LabelItem: Story = {
  args: { queues: mockQueues, queue: mockQueue, datasets: mockQueueDatasets, onAnnotateItem: fn(), onCompleteItem: fn(), onAddItemToDataset: fn(), onBack: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByText("Item 2 of 3")).toBeInTheDocument()
    await userEvent.click(canvas.getAllByRole("button", { name: "pass" })[0])
    await expect(args.onAnnotateItem).toHaveBeenCalledWith("aqi_2", { feedback: { writes_only_business: 1 } })
    await userEvent.click(canvas.getByRole("button", { name: /Add to dataset/ }))
    await expect(args.onAddItemToDataset).toHaveBeenCalledWith("aqi_2", "Saved the view, and wrote probe.md to check the query first.", { datasetId: "ds_writes" })
    await userEvent.click(canvas.getByRole("button", { name: "Next (mark as completed)" }))
    await expect(args.onCompleteItem).toHaveBeenCalledWith("aqi_2")
  },
}

/** "+ Annotation Queue" opens the Create Annotation Queue page. */
export const StartCreate: Story = {
  args: { queues: mockQueues, onStartCreate: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole("button", { name: /Annotation Queue/ }))
    await expect(args.onStartCreate).toHaveBeenCalled()
  },
}

/** The create page: Create stays disabled until the queue is complete. */
export const CreateQueue: Story = {
  args: { queues: mockQueues, creating: true, packs: mockPacks, datasets: mockQueueDatasets, onCreateQueue: fn(), onCancelCreate: fn() },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByRole("button", { name: "Create" })).toBeDisabled()
    await expect(canvas.getByText("Feedback Rubric")).toBeInTheDocument()
  },
}
