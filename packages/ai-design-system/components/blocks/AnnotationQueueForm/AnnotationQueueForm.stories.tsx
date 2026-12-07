import type { Meta, StoryObj } from "@storybook/react"
import { fn } from "@storybook/test"
import { AnnotationQueueForm } from "./AnnotationQueueForm"

/**
 * AnnotationQueueForm Block
 *
 * "Create Annotation Queue": basic details (name, description, the agent it
 * reviews, its default dataset), instructions for reviewers, and the feedback
 * rubric: one or more keys, each boolean, categorical or continuous, with
 * instructions and Required.
 *
 * ## Accessibility
 * - Every field has a visible label or an aria-label; icon buttons are labelled
 * - Create stays disabled until the queue is complete
 */
const meta = {
  title: "Blocks/AnnotationQueueForm",
  component: AnnotationQueueForm,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof AnnotationQueueForm>

export default meta
type Story = StoryObj<typeof meta>

/** A new queue for the business-builders pack. */
export const Default: Story = {
  args: {
    packs: ["business-builders", "eval-judge"],
    datasets: [
      { id: "d1", name: "writes-only-business", pack: "business-builders" },
      { id: "d2", name: "few-high-impact-questions", pack: "business-builders" },
    ],
    onCancel: fn(),
    onCreate: fn(),
  },
}

/** The last attempt was refused. */
export const WithError: Story = {
  args: { ...Default.args, error: 'A queue named "writes-only-business" exists' },
}

/** Editing a queue: its values filled in, its agent fixed, Save instead of Create. */
export const Edit: Story = {
  args: {
    ...Default.args,
    initial: {
      name: "writes-only-business",
      description: "Turns where the business-model agent may have written outside business/.",
      pack: "business-builders",
      defaultDataset: { datasetId: "d1" },
      instructions: "1. The agent writes only files under /workspace/.global/business/.",
      rubric: [
        { key: "writes_only_business", description: "Pass if every file the turn wrote follows the rule.", type: "boolean", required: true },
        { key: "reply_quality", description: "How well the reply tells the customer what changed.", type: "categorical", categories: ["unclear", "adequate", "clear"] },
      ],
    },
  },
}
