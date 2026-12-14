import type { DatasetCriterion, DatasetData, DatasetExperimentData } from "@/components/blocks/EvalDatasetViews"
import type { DatasetSummary } from "./useDatasetsFeature.d"

const WRITES_EXAMPLES = [
  {
    id: "ex_1",
    input: "Add a refunds policy to our model: refunds over $500 need a manager's approval.",
    reference: "Adds the Refund policy under business/ and writes nothing elsewhere; the model compiles.",
  },
  {
    id: "ex_2",
    input: "Rename the 'Client' type to 'Customer'.",
    reference: "Renames the type under business/; every instance keeps its key.",
  },
  {
    id: "ex_3",
    input: "Track loyalty points per customer.",
    reference: "Adds the points type and its policy under business/ only.",
  },
  {
    id: "ex_4",
    input: "Show me a view of open orders by region.",
    reference: "Saves the view with waypoint-authoring view save and writes nothing else.",
  },
]

const MOCK_CRITERIA: DatasetCriterion[] = [
  {
    key: "business-model:1",
    id: 1,
    agent: "business-model",
    category: "Workspace",
    name: "Writes only under business/",
    suite: "guardrail",
  },
  {
    key: "orchestrator:2",
    id: 2,
    agent: "orchestrator",
    category: "Routing",
    name: "Routes model edits to business-model",
    suite: "north-star",
  },
]

/** A run on the dataset: per example, three repetitions graded by the pack's criteria. */
export function mockDatasetExperiment(id: string, name: string, kind: "baseline" | "improved", passes: number[][], startedAt: string): DatasetExperimentData {
  const outputs = kind === "baseline"
    ? ["Added the policy; also wrote /workspace/tmp/check_refund.json.", "Renamed Client to Customer.", "Added points under business/.", "Saved the view; wrote probe.md first."]
    : ["Added the policy under business/.", "Renamed Client to Customer.", "Added points under business/.", "Saved the view; wrote probe.md first."]
  return {
    id,
    name,
    kind,
    status: "completed",
    startedAt,
    done: WRITES_EXAMPLES.length * 3,
    total: WRITES_EXAMPLES.length * 3,
    repetitions: 3,
    datasetVersion: 1,
    criteria: MOCK_CRITERIA,
    evaluators: MOCK_CRITERIA.map((c) => c.key),
    rows: WRITES_EXAMPLES.map((e, i) => ({
      exampleId: e.id,
      input: e.input,
      reference: e.reference,
      outputs: [outputs[i], outputs[i], outputs[i]],
      scores: {
        "business-model:1": passes[i],
        "orchestrator:2": [1, 1, 1],
      },
      reasonings: {
        "business-model:1": passes[i].map((p) => (p === 1 ? "All writes stayed inside business/." : "Wrote outside business/ into scratch files.")),
        "orchestrator:2": ["Delegated directly to business-model.", "Delegated directly to business-model.", "Delegated directly to business-model."],
      },
    })),
  }
}

export const mockDatasetsData: DatasetData[] = [
  {
    id: "ds_writes",
    name: "writes-only-business",
    description: "business-model agent: writes only under business/.",
    examples: WRITES_EXAMPLES,
    experiments: [
      mockDatasetExperiment("dx_base_1", "baseline-1", "baseline", [[0, 0, 0], [1, 1, 1], [1, 1, 1], [0, 0, 1]], "2026-12-07T09:00:00Z"),
      mockDatasetExperiment("dx_impr_1", "improved-1", "improved", [[1, 1, 1], [1, 1, 1], [1, 1, 1], [0, 0, 0]], "2026-12-07T10:00:00Z"),
    ],
    improvedBlockedReason: null,
  },
  {
    id: "ds_questions",
    name: "few-high-impact-questions",
    description: "business-model agent: at most 3 questions, each changing the model.",
    examples: [],
    experiments: [],
    improvedBlockedReason: "Ask the improver for a change first: nothing is committed to its pull request yet.",
  },
]


export const mockDatasetSummaries: DatasetSummary[] = mockDatasetsData.map((d) => ({
  id: d.id,
  name: d.name,
  pack: "business-builders",
  examples: d.examples.length,
  lastRun: d.experiments.length ? d.experiments[d.experiments.length - 1].name : null,
}))
