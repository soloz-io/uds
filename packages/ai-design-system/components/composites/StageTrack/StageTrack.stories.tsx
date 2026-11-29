import type { Meta, StoryObj } from "@storybook/react"
import { StageTrack } from "./StageTrack"

const meta = {
  title: "Composites/StageTrack",
  component: StageTrack,
  parameters: { layout: "padded" },
} satisfies Meta<typeof StageTrack>

export default meta
type Story = StoryObj<typeof meta>

const stages = (current: number, status: "active" | "waiting" | "failed") =>
  ["Grading", "Review", "Proposals", "Experiments", "Pull requests"].map((label, i) => ({
    id: label.toLowerCase(),
    label,
    status: i < current ? ("completed" as const) : i === current ? status : ("upcoming" as const),
  }))

/** Work under way: the grading. */
export const Active: Story = { args: { stages: stages(0, "active") } }

/** Waiting on the person: their review. */
export const WaitingOnThePerson: Story = { args: { stages: stages(1, "waiting") } }

/** Further along: experiments running. */
export const Experiments: Story = { args: { stages: stages(3, "active") } }

/** Stopped on an error. */
export const Failed: Story = { args: { stages: stages(3, "failed") } }

/** Every stage done. */
export const Done: Story = { args: { stages: stages(5, "active") } }

/** Two stages in progress at once, with counts. */
export const InParallel: Story = {
  args: {
    stages: [
      { id: "grading", label: "Grading", status: "completed" },
      { id: "review", label: "Review", status: "completed" },
      { id: "improve", label: "Improve", status: "waiting", detail: "0 of 2 packs finished" },
      { id: "prs", label: "Pull requests", status: "active", detail: "1 draft" },
    ],
  },
}
