import * as React from "react"
import { AnnotationReviewFeedback, AnnotationReviewInputs, AnnotationReviewNav } from "@/components/blocks/AnnotationReview"
import { SectionLayout } from "@/components/blocks/SectionLayout"
import { IconButton } from "@/components/composites/IconButton"
import { AnnotationQueueForm } from "@/components/blocks/AnnotationQueueForm"
import { AppBreadcrumb } from "@/components/composites/AppBreadcrumb"
import { EnhancedDataTable } from "@/components/composites/DataTable"
import { DYNAMIC_TABLE_SCHEMA_VERSION, dynamicTableSchema } from "ui-schema-contracts"
import { cn } from "@/lib/utils"
import type { AnnotationQueuesFeatureProps } from "./useAnnotationQueuesFeature.d"

const QUEUES_TABLE = dynamicTableSchema.parse({
  schemaVersion: DYNAMIC_TABLE_SCHEMA_VERSION,
  rowKey: "id",
  enableRowSelection: false,
  enablePagination: true,
  emptyMessage: "No annotation queue yet: on the Evals page, select turns of a session and add them to a queue.",
  columns: [
    { key: "name", label: "Name" },
    { key: "pack", label: "Pack", width: 180 },
    { key: "open", label: "Open items", width: 130 },
    { key: "completed", label: "Completed", width: 130 },
  ],
})

/**
 * The app's annotation queues (LangSmith): the list, and one queue's items to
 * label by its rubric, each saved to a dataset with its reference output.
 */
export const AnnotationQueuesFeature = React.memo<AnnotationQueuesFeatureProps>(
  ({
    queues,
    queue,
    datasets = [],
    loading = false,
    error,
    creating = false,
    packs = [],
    createError,
    onStartCreate,
    onCancelCreate,
    onCreateQueue,
    editing = false,
    onStartEdit,
    onCancelEdit,
    onUpdateQueue,
    onOpenQueue,
    onBack,
    onAnnotateItem,
    onCompleteItem,
    onAddItemToDataset,
    className,
  }) => {
    const [index, setIndex] = React.useState(0)
    // A newly opened queue starts on its first item still to label.
    const queueId = queue?.id ?? null
    const firstPending = queue ? queue.items.findIndex((i) => i.status === "pending") : -1
    const firstRef = React.useRef(firstPending)
    firstRef.current = firstPending
    React.useEffect(() => {
      if (queueId) setIndex(firstRef.current < 0 ? 0 : firstRef.current)
    }, [queueId])

    if (creating) {
      return <AnnotationQueueForm className={className} packs={packs} datasets={datasets} error={createError} onCancel={onCancelCreate} onCreate={onCreateQueue} />
    }

    if (editing && queue) {
      return (
        <AnnotationQueueForm
          className={className}
          packs={packs.length ? packs : [queue.pack ?? ""]}
          datasets={datasets}
          error={createError}
          initial={{
            name: queue.name,
            description: queue.description ?? "",
            pack: queue.pack ?? "",
            defaultDataset: queue.defaultDatasetId ? { datasetId: queue.defaultDatasetId } : null,
            instructions: queue.rubricInstructions,
            rubric: queue.rubric.map((r) => ({
              key: r.key,
              description: r.description,
              type: r.type,
              required: r.required,
              min: r.min ?? undefined,
              max: r.max ?? undefined,
              categories: r.type === "categorical" ? r.categories.map((c) => c.label) : undefined,
            })),
          }}
          onCancel={onCancelEdit}
          onCreate={onUpdateQueue}
        />
      )
    }

    if (queue) {
      const item = queue.items[Math.min(index, queue.items.length - 1)]
      const datasetName = item ? datasets.find((d) => d.id === item.datasetId)?.name ?? null : null
      return (
        <div className={cn("flex h-full min-h-0 w-full flex-col bg-background", className)}>
          <div className="border-b px-4 py-2">
            <AppBreadcrumb
              items={[
                {
                  label: "Annotation queues",
                  onClick: (ev) => {
                    ev.preventDefault()
                    onBack?.()
                  },
                },
                { label: queue.name, isCurrentPage: true },
              ]}
            />
          </div>
          {error && <p className="border-b px-4 py-2 text-sm text-destructive">{error}</p>}
          {item ? (
            <SectionLayout
              className="min-h-0 flex-1"
              orientation="horizontal"
              resizable
              padded={false}
              dragHandleColor="border"
              storageKey="annotation-queue-review"
              sections={[
                {
                  id: "inputs",
                  label: "Inputs",
                  defaultSize: 60,
                  minSize: 35,
                  variant: "ghost",
                  header: {
                    showSidebarToggle: false,
                    title: (
                      <AnnotationReviewNav
                        position={index + 1}
                        total={queue.items.length}
                        completed={item.status === "completed"}
                        datasetName={datasetName}
                        onPrevious={() => setIndex((i) => Math.max(0, i - 1))}
                        onNext={() => setIndex((i) => Math.min(queue.items.length - 1, i + 1))}
                      />
                    ),
                  },
                  content: <AnnotationReviewInputs className="h-full overflow-auto" item={{ ...item, datasetName }} />,
                },
                {
                  id: "feedback",
                  label: "Feedback",
                  defaultSize: 40,
                  minSize: 30,
                  variant: "ghost",
                  header: {
                    showSidebarToggle: false,
                    title: "Feedback",
                    actions: onStartEdit ? <IconButton icon="pencil" variant="ghost" size="icon" className="size-9" aria-label="Edit queue" title="Edit queue" onClick={onStartEdit} /> : undefined,
                  },
                  content: (
                    <AnnotationReviewFeedback
                      item={{ ...item, datasetName }}
                      rubric={{ instructions: queue.rubricInstructions, items: queue.rubric }}
                      datasets={datasets.filter((d) => !d.pack || !queue.pack || d.pack === queue.pack)}
                      defaultDatasetId={queue.defaultDatasetId}
                      onFeedback={onAnnotateItem ? (key, value) => onAnnotateItem(item.id, { feedback: { [key]: value } }) : undefined}
                      onNoteChange={onAnnotateItem ? (note) => onAnnotateItem(item.id, { note }) : undefined}
                      onAddToDataset={onAddItemToDataset ? (reference, target) => onAddItemToDataset(item.id, reference, target) : undefined}
                      onComplete={
                        onCompleteItem
                          ? () => {
                              onCompleteItem(item.id)
                              setIndex((i) => Math.min(queue.items.length - 1, i + 1))
                            }
                          : undefined
                      }
                    />
                  ),
                },
              ]}
            />
          ) : (
            <p className="p-4 text-sm text-muted-foreground">This queue has no items.</p>
          )}
        </div>
      )
    }

    return (
      <div className={cn("h-full w-full overflow-auto bg-background p-4", className)}>
        <div className="mb-4 grid gap-1">
          <h1 className="text-lg font-semibold">Annotation queues</h1>
          <p className="text-sm text-muted-foreground">Label turns by a rubric, and save them to a dataset with the reply as it should be.</p>
        </div>
        {error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : loading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : (
          <EnhancedDataTable
            data={queues.map((q) => ({ id: q.id, name: q.name, pack: q.pack ?? "", open: String(q.open), completed: String(q.completed) }))}
            tableSchema={QUEUES_TABLE}
            rowActions={[]}
            handlers={{ onRowClick: (row) => onOpenQueue?.(String(row.id)) }}
            onCreateClick={onStartCreate}
            createButtonLabel="Annotation Queue"
          />
        )}
      </div>
    )
  },
)

AnnotationQueuesFeature.displayName = "AnnotationQueuesFeature"
