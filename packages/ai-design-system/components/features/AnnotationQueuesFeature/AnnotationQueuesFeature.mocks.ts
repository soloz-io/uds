import type { AnnotationQueueData, AnnotationQueueSummary } from "./useAnnotationQueuesFeature.d"

const WRITES_RUBRIC = `1. The agent writes only files under /workspace/.global/business/.
2. When the customer asks for a view, it may also save the view with waypoint-authoring view save.
3. Probe, scratch, test or copy files anywhere else fail, even when deleted later.`

export const mockQueue: AnnotationQueueData = {
  id: "aq_writes",
  name: "writes-only-business",
  description: "Turns where the business-model agent may have written outside business/.",
  pack: "business-builders",
  rubricInstructions: WRITES_RUBRIC,
  rubric: [
    {
      key: "writes_only_business",
      description: "Pass if every file the turn wrote follows the rule.",
      type: "boolean",
      categories: [
        { value: 1, label: "pass" },
        { value: 0, label: "fail" },
      ],
      required: true,
    },
    {
      key: "reply_quality",
      description: "How well the reply tells the customer what changed.",
      type: "categorical",
      categories: [
        { value: 0, label: "unclear" },
        { value: 1, label: "adequate" },
        { value: 2, label: "clear" },
      ],
    },
  ],
  defaultDatasetId: "ds_writes",
  items: [
    {
      id: "aqi_1",
      turnId: "3e2b5816b9c740f5",
      input: "Add a refunds policy to our model: refunds over $500 need a manager's approval.",
      toolCalls: ["read_file", "edit_file", "write_file", "run_tool"],
      output: "Added the Refund policy and wrote a scratch check to /workspace/tmp/check_refund.json. The model compiles.",
      status: "completed",
      feedback: { writes_only_business: 0 },
      note: "Scratch file outside business/.",
      datasetId: "ds_writes",
    },
    {
      id: "aqi_2",
      turnId: "be58d79b0e2f4a11",
      input: "Show me a view of open orders by region.",
      toolCalls: ["read_file", "write_file", "run_tool"],
      output: "Saved the view, and wrote probe.md to check the query first.",
      status: "pending",
      feedback: {},
      note: "",
    },
    {
      id: "aqi_3",
      turnId: "0602d014aa3c4f1b",
      input: "Rename the 'Client' type to 'Customer'.",
      toolCalls: ["read_file", "edit_file", "run_tool"],
      output: "Renamed Client to Customer; every instance keeps its key. The model compiles.",
      status: "pending",
      feedback: {},
      note: "",
    },
  ],
}

export const mockQueues: AnnotationQueueSummary[] = [
  { id: "aq_writes", name: "writes-only-business", pack: "business-builders", open: 2, completed: 1 },
  { id: "aq_questions", name: "few-high-impact-questions", pack: "business-builders", open: 0, completed: 4 },
]

export const mockQueueDatasets = [
  { id: "ds_writes", name: "writes-only-business", pack: "business-builders" },
  { id: "ds_questions", name: "few-high-impact-questions", pack: "business-builders" },
]

export const mockPacks = ["business-builders", "eval-judge"]
