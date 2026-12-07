import type { Meta, StoryObj } from "@storybook/react"
import { fn } from "@storybook/test"
import { AnnotationQueueDialog } from "./AnnotationQueueDialog"

/**
 * AnnotationQueueDialog Composite
 *
 * "Add to annotation queue": add the selected turns to an existing queue, or
 * create one with its rubric instructions, a pass/fail feedback key and the
 * dataset its annotated items are saved to by default.
 *
 * ## Accessibility
 * - Every field has a visible label; the mode switch is a labelled toggle group
 * - "Add to queue" stays disabled until the required fields are filled
 */
const meta = {
  title: "Composites/AnnotationQueueDialog",
  component: AnnotationQueueDialog,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
} satisfies Meta<typeof AnnotationQueueDialog>

export default meta
type Story = StoryObj<typeof meta>

/** Existing queues to pick from. */
export const Default: Story = {
  args: {
    open: true,
    onOpenChange: fn(),
    itemCount: 3,
    queues: [
      { id: "q1", name: "writes-only-business" },
      { id: "q2", name: "few-high-impact-questions" },
    ],
    datasets: [
      { id: "d1", name: "writes-only-business" },
      { id: "d2", name: "few-high-impact-questions" },
    ],
    onSubmit: fn(),
  },
}

/** No queue yet: the dialog opens on "New queue". */
export const NoQueues: Story = {
  args: {
    open: true,
    onOpenChange: fn(),
    itemCount: 1,
    queues: [],
    datasets: [],
    onSubmit: fn(),
  },
}
