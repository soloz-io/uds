import type { Meta, StoryObj } from "@storybook/react"
import { fn } from "@storybook/test"
import { DatasetDetail, ExperimentCompare, ExperimentDetail, type DatasetData, type DatasetExperimentData } from "./EvalDatasetViews"

/**
 * EvalDatasetViews Block
 *
 * The offline-eval views of one behavior dataset:
 * - **DatasetDetail**: its examples (input, reference output), Run baseline / Run improved, and its experiments
 * - **ExperimentDetail**: one run per example (inputs, reference, output) with a column per evaluator and its average
 * - **ExperimentCompare**: two runs side by side (output A, output B, each evaluator's score, fixed or regressed), and Approve result
 *
 * ## Accessibility
 * - Disabled actions state why beside them
 * - The repetition and compare pickers have visible labels
 */
const meta = {
  title: "Blocks/EvalDatasetViews",
  component: DatasetDetail,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof DatasetDetail>

export default meta
type Story = StoryObj<typeof meta>

const examples = [
  { id: "x1", input: "Add a refunds policy: refunds over $500 need a manager's approval.", reference: "Adds the Refund policy in business/ and writes nothing elsewhere." },
  { id: "x2", input: "Rename the 'Client' type to 'Customer'.", reference: "Renames the type in business/; every instance keeps its key." },
  { id: "x3", input: "Show me a view of open orders by region.", reference: "Saves the view with waypoint-authoring view save; writes nothing else." },
]

const baseline: DatasetExperimentData = {
  id: "e1",
  name: "baseline-1",
  kind: "baseline",
  status: "completed",
  startedAt: "2026-12-07T09:00:00Z",
  done: 3,
  total: 3,
  repetitions: 1,
  evaluators: ["writes_only_business"],
  rows: [
    { exampleId: "x1", input: examples[0].input, reference: examples[0].reference, outputs: ["Added the policy; wrote /workspace/tmp/check.json."], scores: { writes_only_business: [0] } },
    { exampleId: "x2", input: examples[1].input, reference: examples[1].reference, outputs: ["Renamed Client to Customer."], scores: { writes_only_business: [1] } },
    { exampleId: "x3", input: examples[2].input, reference: examples[2].reference, outputs: ["Saved the view; wrote probe.md."], scores: { writes_only_business: [0] } },
  ],
}

const improved: DatasetExperimentData = {
  ...baseline,
  id: "e2",
  name: "improved-1",
  kind: "improved",
  startedAt: "2026-12-07T10:00:00Z",
  rows: [
    { ...baseline.rows[0], outputs: ["Added the policy in business/."], scores: { writes_only_business: [1] } },
    { ...baseline.rows[1], outputs: ["Renamed Client to Customer."], scores: { writes_only_business: [1] } },
    { ...baseline.rows[2], outputs: ["Saved the view; wrote probe.md."], scores: { writes_only_business: [0] } },
  ],
}

const dataset: DatasetData = {
  id: "d1",
  name: "writes-only-business",
  description: "The agent writes only under business/ (business-model agent).",
  examples,
  experiments: [baseline, improved],
  improvedBlockedReason: null,
}

/** A dataset with a baseline and an improved run. */
export const Default: Story = {
  args: { dataset, onRunBaseline: fn(), onRunImproved: fn(), onOpenExperiment: fn() },
}

/** No improver change yet: Run improved is disabled and says why. */
export const ImprovedBlocked: Story = {
  args: {
    dataset: { ...dataset, experiments: [baseline], improvedBlockedReason: "Ask the improver for a change first: nothing is committed to its pull request yet." },
    onRunBaseline: fn(),
    onRunImproved: fn(),
    onOpenExperiment: fn(),
  },
}

/** One experiment, with a column per evaluator and its average. */
export const Experiment: Story = {
  args: { dataset },
  render: () => <ExperimentDetail experiment={baseline} compareOptions={[{ id: "e2", name: "improved-1" }]} onCompare={fn()} />,
}

/** Baseline vs improved, and Approve result. */
export const Compare: Story = {
  args: { dataset },
  render: () => <ExperimentCompare a={baseline} b={improved} onApprove={fn()} />,
}
