import * as React from "react"
import { mockPacks, mockQueue, mockQueueDatasets, mockQueues } from "./AnnotationQueuesFeature.mocks"
import type { AnnotationDatasetTarget, AnnotationQueueData, UseAnnotationQueuesFeatureReturn } from "./useAnnotationQueuesFeature.d"

export function useAnnotationQueuesFeatureMock(overrides?: Partial<UseAnnotationQueuesFeatureReturn>): UseAnnotationQueuesFeatureReturn {
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [creating, setCreating] = React.useState(false)
  const [editing, setEditing] = React.useState(false)
  const [created, setCreated] = React.useState<AnnotationQueueData[]>([])
  const [queue, setQueue] = React.useState<AnnotationQueueData>(mockQueue)
  const [datasets, setDatasets] = React.useState(mockQueueDatasets)

  const update = (itemId: string, patch: Partial<AnnotationQueueData["items"][number]>) =>
    setQueue((q) => ({ ...q, items: q.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) }))

  const datasetFor = (target: AnnotationDatasetTarget) => {
    if ("datasetId" in target) return target.datasetId
    const id = `ds_${Date.now().toString(36)}`
    setDatasets((ds) => [...ds, { id, name: target.newDatasetName, pack: "business-builders" }])
    return id
  }

  const open = queue.items.filter((i) => i.status === "pending").length
  return {
    queues: [
      ...mockQueues.map((q) => (q.id === queue.id ? { ...q, open, completed: queue.items.length - open } : q)),
      ...created.map((q) => ({ id: q.id, name: q.name, pack: "business-builders", open: 0, completed: 0 })),
    ],
    queue: openId === queue.id ? queue : created.find((q) => q.id === openId) ?? null,
    creating,
    editing,
    packs: mockPacks,
    onStartEdit: () => setEditing(true),
    onCancelEdit: () => setEditing(false),
    onUpdateQueue: (values) => {
      setQueue((q) => ({
        ...q,
        name: values.name,
        description: values.description,
        rubricInstructions: values.instructions,
        defaultDatasetId: values.defaultDataset ? datasetFor(values.defaultDataset) : null,
        rubric: values.rubric.map((r) => ({
          key: r.key,
          description: r.description,
          type: r.type,
          required: r.required,
          min: r.min,
          max: r.max,
          categories:
            r.type === "boolean"
              ? [
                  { value: 1, label: "pass" },
                  { value: 0, label: "fail" },
                ]
              : (r.categories ?? []).map((label, value) => ({ value, label })),
        })),
      }))
      setEditing(false)
    },
    onStartCreate: () => setCreating(true),
    onCancelCreate: () => setCreating(false),
    onCreateQueue: (values) => {
      const id = `aq_${Date.now().toString(36)}`
      const defaultDatasetId = values.defaultDataset ? datasetFor(values.defaultDataset) : null
      setCreated((qs) => [
        ...qs,
        {
          id,
          name: values.name,
          description: values.description,
          rubricInstructions: values.instructions,
          defaultDatasetId,
          items: [],
          rubric: values.rubric.map((r) => ({
            key: r.key,
            description: r.description,
            type: r.type,
            required: r.required,
            min: r.min,
            max: r.max,
            categories:
              r.type === "boolean"
                ? [
                    { value: 1, label: "pass" },
                    { value: 0, label: "fail" },
                  ]
                : (r.categories ?? []).map((label, value) => ({ value, label })),
          })),
        },
      ])
      setCreating(false)
      setOpenId(id)
    },
    datasets,
    onOpenQueue: setOpenId,
    onBack: () => setOpenId(null),
    onAnnotateItem: (itemId, annotation) => {
      const item = queue.items.find((i) => i.id === itemId)
      const feedback = { ...(item?.feedback ?? {}) }
      for (const [k, v] of Object.entries(annotation.feedback ?? {})) {
        if (v === null) delete feedback[k]
        else feedback[k] = v
      }
      update(itemId, { ...(annotation.feedback ? { feedback } : {}), ...(annotation.note !== undefined ? { note: annotation.note } : {}) })
    },
    onCompleteItem: (itemId) => update(itemId, { status: "completed" }),
    onAddItemToDataset: (itemId, _reference, target) => update(itemId, { datasetId: datasetFor(target) }),
    ...overrides,
  }
}
