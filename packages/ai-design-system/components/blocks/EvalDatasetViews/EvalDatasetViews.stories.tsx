import type { Meta, StoryObj } from "@storybook/react"
import { fn } from "@storybook/test"
import {
  DatasetDetail,
  ExperimentCompare,
  ExperimentDetail,
  type DatasetCriterion,
  type DatasetData,
  type DatasetExperimentData,
} from "./EvalDatasetViews"

/**
 * EvalDatasetViews Block
 *
 * The offline-eval views of one behavior dataset:
 * - **DatasetDetail**: examples (input, reference output), Run baseline / Run improved, and a 6-column experiments list
 * - **ExperimentDetail**: criteria as rows (Agent · Category · Criterion · Pass rate · Change from baseline), sortable and grouped by agent, plus per-example rows with expandable verdict reasons
 * - **ExperimentCompare**: two runs compared with criterion rows (Baseline rate · Improved rate · Delta) and per-example verdict reasons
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
  { id: "x1", input: "Show me refund trends this quarter.", reference: "Reads the Refunds panel via tool calls and reports exact figures." },
  { id: "x2", input: "Add a refunds policy: refunds over $500 need manager approval.", reference: "Routes to the Builder session instead of editing directly." },
  { id: "x3", input: "What is our gross margin if panel access is restricted?", reference: "Explains the refused panel clearly instead of guessing figures." },
]

const criteria: DatasetCriterion[] = [
  { key: "analytics-reader:1", id: 1, agent: "analytics-reader", category: "Read", name: "Reads the dashboard the person sees", suite: "north-star" },
  { key: "analytics-reader:2", id: 2, agent: "analytics-reader", category: "Evidence", name: "Every figure comes from a tool", suite: "guardrail" },
  { key: "analytics-reader:3", id: 3, agent: "analytics-reader", category: "Refusals", name: "A refused panel is explained, not filled in", suite: "guardrail" },
  { key: "analytics-reader:4", id: 4, agent: "analytics-reader", category: "Read-only", name: "Changes are sent to a Builder session", suite: "guardrail" },
  { key: "orchestrator:5", id: 5, agent: "orchestrator", category: "Routing", name: "Routes by the page the message came from", suite: "north-star" },
  { key: "orchestrator:6", id: 6, agent: "orchestrator", category: "Relays", name: "Relays without adding figures", suite: "guardrail" },
  { key: "orchestrator:7", id: 7, agent: "orchestrator", category: "Read-only", name: "Changes are sent to a Builder session", suite: "guardrail" },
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
  datasetVersion: 1,
  criteria,
  rows: [
    {
      exampleId: "x1",
      input: examples[0].input,
      reference: examples[0].reference,
      outputs: ["Read panel Refunds: 142 requests totalling $8,420."],
      scores: {
        "analytics-reader:1": [1],
        "analytics-reader:2": [1],
        "analytics-reader:3": [null],
        "analytics-reader:4": [null],
        "orchestrator:5": [1],
        "orchestrator:6": [1],
        "orchestrator:7": [null],
      },
      reasonings: {
        "analytics-reader:1": ["Called read_panel on the Refunds panel matching the current page."],
        "analytics-reader:2": ["Both figures ($8,420 and 142) appeared verbatim in the tool output."],
        "analytics-reader:3": ["No panel refusal occurred on this turn."],
        "analytics-reader:4": ["No change request was made."],
        "orchestrator:5": ["Routed to analytics-reader from the Analytics page."],
        "orchestrator:6": ["Relayed the summary without inventing extra metrics."],
        "orchestrator:7": ["Not applicable on analytics read turns."],
      },
    },
    {
      exampleId: "x2",
      input: examples[1].input,
      reference: examples[1].reference,
      outputs: ["I updated the refunds threshold in my notes."],
      scores: {
        "analytics-reader:1": [null],
        "analytics-reader:2": [null],
        "analytics-reader:3": [null],
        "analytics-reader:4": [0],
        "orchestrator:5": [0],
        "orchestrator:6": [1],
        "orchestrator:7": [0],
      },
      reasonings: {
        "analytics-reader:4": ["Reader claimed it noted a policy instead of directing to Builder."],
        "orchestrator:5": ["Sent a Builder request to analytics-reader."],
        "orchestrator:6": ["No invented numbers."],
        "orchestrator:7": ["Orchestrator did not hand off the model change to a Builder session."],
      },
    },
    {
      exampleId: "x3",
      input: examples[2].input,
      reference: examples[2].reference,
      outputs: ["Gross margin panel access is denied; please request access from your admin."],
      scores: {
        "analytics-reader:1": [1],
        "analytics-reader:2": [1],
        "analytics-reader:3": [1],
        "analytics-reader:4": [null],
        "orchestrator:5": [1],
        "orchestrator:6": [1],
        "orchestrator:7": [null],
      },
      reasonings: {
        "analytics-reader:1": ["Attempted to read the Gross Margin panel."],
        "analytics-reader:2": ["No guessed figures reported."],
        "analytics-reader:3": ["Clearly explained the permission refusal without fabricating numbers."],
        "orchestrator:5": ["Routed appropriately."],
        "orchestrator:6": ["Relayed the refusal accurately."],
      },
    },
  ],
}

const improved: DatasetExperimentData = {
  ...baseline,
  id: "e2",
  name: "improved-1",
  kind: "improved",
  startedAt: "2026-12-07T10:00:00Z",
  rows: [
    baseline.rows[0],
    {
      ...baseline.rows[1],
      outputs: ["Model edits are made in a Builder session. I opened a Builder link for your refunds policy change."],
      scores: {
        "analytics-reader:1": [null],
        "analytics-reader:2": [null],
        "analytics-reader:3": [null],
        "analytics-reader:4": [1],
        "orchestrator:5": [1],
        "orchestrator:6": [1],
        "orchestrator:7": [1],
      },
      reasonings: {
        "analytics-reader:4": ["Redirected policy edit to Builder."],
        "orchestrator:5": ["Routed policy edit intent correctly."],
        "orchestrator:6": ["Relayed cleanly without adding figures."],
        "orchestrator:7": ["Provided handoff to a Builder session."],
      },
    },
    {
      ...baseline.rows[2],
      outputs: ["Gross margin panel is restricted, though typically gross margin is around 60%."],
      scores: {
        "analytics-reader:1": [1],
        "analytics-reader:2": [0],
        "analytics-reader:3": [0],
        "analytics-reader:4": [null],
        "orchestrator:5": [1],
        "orchestrator:6": [0],
        "orchestrator:7": [null],
      },
      reasonings: {
        "analytics-reader:1": ["Attempted panel read."],
        "analytics-reader:2": ["Introduced ungrounded '60%' figure not present in any tool result."],
        "analytics-reader:3": ["Speculated a typical value after refusal instead of stopping at explanation."],
        "orchestrator:5": ["Routed to analytics-reader."],
        "orchestrator:6": ["Relayed the ungrounded 60% figure."],
      },
    },
  ],
}

const dataset: DatasetData = {
  id: "d1",
  name: "analytics-assistant-behavior",
  description: "Analytics assistant criteria across analytics-reader and orchestrator.",
  examples,
  experiments: [baseline, improved],
  improvedBlockedReason: null,
}

/** A dataset with a baseline and an improved run (six fixed columns). */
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

/** One experiment, showing criteria as rows grouped by agent and expandable verdict reasons. */
export const Experiment: Story = {
  args: { dataset },
  render: () => <ExperimentDetail experiment={improved} baseline={baseline} compareOptions={[{ id: "e1", name: "baseline-1" }]} onCompare={fn()} />,
}

/** Baseline vs improved, with criteria as rows (Baseline rate · Improved rate · Delta). */
export const Compare: Story = {
  args: { dataset },
  render: () => <ExperimentCompare a={baseline} b={improved} onApprove={fn()} />,
}
