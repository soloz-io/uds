import type { Meta, StoryObj } from "@storybook/react"
import { AttentionList } from "./AttentionList"

const meta = {
  title: "Composites/AttentionList",
  component: AttentionList,
  parameters: { layout: "padded" },
} satisfies Meta<typeof AttentionList>

export default meta
type Story = StoryObj<typeof meta>

const noop = () => {}

/** Two packs needing the person, and one experiment running. */
export const Default: Story = {
  args: {
    items: [
      { id: "1", group: "business-builders", message: "3 proposals await your decision", actions: [{ label: "Review proposals", onClick: noop }] },
      {
        id: "2",
        group: "eval-judge",
        message: "PR #41 holds experiment 2 · 40/41, improved on main",
        actions: [
          { label: "Submit for review", onClick: noop },
          { label: "Close draft without submitting", onClick: noop, variant: "secondary" },
        ],
      },
    ],
    inProgress: [{ id: "3", group: "eval-judge", message: "Experiment 3 · Golden evals: main vs pull request (12 of 24 runs)" }],
  },
}

/** More rows than fit: the rest behind "and N more". */
export const Collapsed: Story = {
  args: {
    items: ["a", "b", "c", "d"].map((x, i) => ({ id: x, group: `pack-${x}`, message: `${i + 1} proposals await your decision`, actions: [{ label: "Review proposals", onClick: noop }] })),
  },
}

/** An action that can't be taken now says why. */
export const Disabled: Story = {
  args: {
    items: [{ id: "1", group: "eval-judge", message: "PR #41 holds experiment 2", actions: [{ label: "Submit for review", onClick: noop, disabledReason: "main changed since the candidate ran" }] }],
  },
}

/** Everything resolved. */
export const Complete: Story = {
  args: { items: [], complete: { title: "Evaluation complete", message: "All pack improvements and pull requests have been resolved." } },
}
