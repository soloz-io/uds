import type { Meta, StoryObj } from "@storybook/react"
import * as React from "react"
import { ReleasesFeature } from "./ReleasesFeature"
import { mockReleasesTableRows } from "./ReleasesFeature.mocks"
import { useReleasesFeatureMock } from "./useReleasesFeature.mock"

const meta = {
  title: "Features/ReleasesFeature",
  component: ReleasesFeature,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  render: (args) => (
    <div className="h-screen w-full">
      <ReleasesFeature {...args} />
    </div>
  ),
} satisfies Meta<typeof ReleasesFeature>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    releases: mockReleasesTableRows,
  },
}

export const Empty: Story = {
  args: {
    releases: [],
  },
}

export const Error: Story = {
  args: {
    releases: [],
    error: "Release updates cannot be followed: No business-builders agent session exists for this project.",
  },
}

export const WithStateManagement: Story = {
  render: () => {
    const state = useReleasesFeatureMock()
    return <ReleasesFeature {...state} className="h-[100dvh]" />
  },
}
