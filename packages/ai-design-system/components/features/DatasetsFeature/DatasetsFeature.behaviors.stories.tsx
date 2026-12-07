import type { Meta, StoryObj } from "@storybook/react"
import * as React from "react"
import { expect, fn, userEvent, within } from "@storybook/test"
import { DatasetsFeature } from "./DatasetsFeature"
import { mockDatasetSummaries, mockDatasetsData } from "./DatasetsFeature.mocks"

const meta = {
  title: "Features/DatasetsFeature/Behaviors",
  component: DatasetsFeature,
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <div className="h-screen w-full">
      <DatasetsFeature {...args} />
    </div>
  ),
} satisfies Meta<typeof DatasetsFeature>

export default meta
type Story = StoryObj<typeof meta>

/** Clicking a dataset opens it. */
export const OpenDataset: Story = {
  args: { datasets: mockDatasetSummaries, onOpenDataset: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByText("writes-only-business"))
    await expect(args.onOpenDataset).toHaveBeenCalledWith("ds_writes")
  },
}

/** An open dataset runs its baseline. */
export const RunBaseline: Story = {
  args: { datasets: mockDatasetSummaries, dataset: mockDatasetsData[0], onRunBaseline: fn(), onRunImproved: fn(), onBack: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole("button", { name: "Run baseline" }))
    await expect(args.onRunBaseline).toHaveBeenCalledWith("ds_writes")
  },
}

/** A dataset with nothing built yet: Run improved is disabled and says why. */
export const ImprovedBlocked: Story = {
  args: { datasets: mockDatasetSummaries, dataset: mockDatasetsData[1], onRunBaseline: fn(), onRunImproved: fn() },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByRole("button", { name: "Run improved" })).toBeDisabled()
  },
}
