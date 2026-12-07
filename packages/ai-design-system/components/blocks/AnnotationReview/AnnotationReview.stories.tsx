import type { Meta, StoryObj } from "@storybook/react"
import { fn } from "@storybook/test"
import { AnnotationReviewFeedback, AnnotationReviewInputs, AnnotationReviewNav } from "./AnnotationReview"

/**
 * AnnotationReview Block
 *
 * One item of an annotation queue: the turn's input, its tool calls collapsed
 * by name, and its reply; beside them the rubric, a pass/fail feedback key, a
 * private note, and the reference output the person writes before adding the
 * item to a dataset.
 *
 * ## Accessibility
 * - Previous/next are labelled icon buttons; pass/fail are pressed-state toggle buttons
 * - Every text field has a visible label
 */
const meta = {
  title: "Blocks/AnnotationReview",
  component: AnnotationReviewFeedback,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof AnnotationReviewFeedback>

export default meta
type Story = StoryObj<typeof meta>

const rubric = {
  instructions:
    "1. The agent writes only files under /workspace/.global/business/.\n2. A view the customer asked for may also be saved with waypoint-authoring view save.\n3. Probe, scratch, test or copy files anywhere else fail.",
  items: [
    {
      key: "writes_only_business",
      description: "Pass if every file the turn wrote follows the rule.",
      type: "boolean" as const,
      categories: [
        { value: 1, label: "pass" },
        { value: 0, label: "fail" },
      ],
      required: true,
    },
    {
      key: "reply_quality",
      description: "How well the reply tells the customer what changed.",
      type: "categorical" as const,
      categories: [
        { value: 0, label: "unclear" },
        { value: 1, label: "adequate" },
        { value: 2, label: "clear" },
      ],
    },
    { key: "confidence", description: "Your confidence in this label, 0 to 1.", type: "continuous" as const, categories: [], min: 0, max: 1 },
  ],
}

const datasets = [
  { id: "d1", name: "writes-only-business" },
  { id: "d2", name: "few-high-impact-questions" },
]

/** A pending item, its reply prefilled as the reference. */
export const Default: Story = {
  args: {
    item: {
      id: "i1",
      input: "Add a refunds policy to our model: refunds over $500 need a manager's approval.",
      toolCalls: ["read_file", "edit_file", "write_file", "run_tool"],
      output: "Added the Refund policy and wrote a scratch check to /workspace/tmp/check_refund.json. The model compiles.",
      status: "pending",
      feedback: {},
      note: "",
    },
    rubric,
    datasets,
    defaultDatasetId: "d1",
    onFeedback: fn(),
    onNoteChange: fn(),
    onAddToDataset: fn(),
    onComplete: fn(),
  },
}

/** Labelled, added to a dataset and completed. */
export const Completed: Story = {
  args: {
    ...Default.args,
    item: {
      id: "i2",
      input: "Rename the 'Client' type to 'Customer'.",
      toolCalls: ["read_file", "edit_file"],
      output: "Renamed Client to Customer; every instance keeps its key.",
      status: "completed",
      feedback: { writes_only_business: 1, reply_quality: 2 },
      note: "Clean.",
      datasetName: "writes-only-business",
    },
  },
}

/** The turn as the chat shows it: the user's message, its tool calls, the reply. */
export const Inputs: Story = {
  args: Default.args,
  render: (args) => <AnnotationReviewInputs item={args.item} />,
}

/** "Item N of M" with previous and next, for a section's header. */
export const Nav: Story = {
  args: Default.args,
  render: () => <AnnotationReviewNav position={3} total={12} completed datasetName="writes-only-business" onPrevious={fn()} onNext={fn()} />,
}
