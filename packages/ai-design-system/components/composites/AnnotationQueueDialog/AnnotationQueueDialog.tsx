"use client"

import * as React from "react"
import { Button } from "@/components/primitives/Button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/primitives/Dialog"
import { Input } from "@/components/primitives/Input"
import { Label } from "@/components/primitives/Label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/primitives/Select"
import { Textarea } from "@/components/primitives/Textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/primitives/ToggleGroup"
import { cn } from "@/lib/utils"

export interface AnnotationQueueOption {
  id: string
  name: string
}

/** Where a new queue's annotated items go by default: an existing dataset, or a new one by name. */
export type AnnotationQueueDatasetChoice = { datasetId: string } | { newDatasetName: string }

/** The queue chosen: an existing one, or a new one with its rubric. */
export type AnnotationQueueChoice =
  | { queueId: string }
  | {
      newQueue: {
        name: string
        description?: string
        rubricInstructions: string
        feedbackKey: string
        feedbackDescription: string
        defaultDataset: AnnotationQueueDatasetChoice
      }
    }

export interface AnnotationQueueDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** How many items are being added, for the title. */
  itemCount: number
  /** Existing queues to add to. */
  queues: AnnotationQueueOption[]
  /** Existing datasets a new queue can save to. */
  datasets: AnnotationQueueOption[]
  onSubmit: (choice: AnnotationQueueChoice) => void
  className?: string
}

const NEW = "__new__"

/**
 * AnnotationQueueDialog Composite
 *
 * "Add to annotation queue" (LangSmith): add the selected items to an existing
 * queue, or create a queue with its name, description, rubric instructions,
 * one pass/fail feedback key and the dataset its items are saved to by default.
 */
export function AnnotationQueueDialog({ open, onOpenChange, itemCount, queues, datasets, onSubmit, className }: AnnotationQueueDialogProps) {
  const [mode, setMode] = React.useState<"existing" | "new">(queues.length ? "existing" : "new")
  const [queueId, setQueueId] = React.useState<string>("")
  const [name, setName] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [rubric, setRubric] = React.useState("")
  const [feedbackKey, setFeedbackKey] = React.useState("")
  const [feedbackDescription, setFeedbackDescription] = React.useState("")
  const [datasetId, setDatasetId] = React.useState<string>(NEW)
  const [datasetName, setDatasetName] = React.useState("")

  const queueCount = queues.length
  const [prevSync, setPrevSync] = React.useState({ open, queueCount })
  if (prevSync.open !== open || prevSync.queueCount !== queueCount) {
    setPrevSync({ open, queueCount })
    if (open) {
      setMode(queueCount ? "existing" : "new")
      setQueueId("")
      setName("")
      setDescription("")
      setRubric("")
      setFeedbackKey("")
      setFeedbackDescription("")
      setDatasetId(NEW)
      setDatasetName("")
    }
  }

  const newReady =
    name.trim() && rubric.trim() && feedbackKey.trim() && feedbackDescription.trim() && (datasetId !== NEW || datasetName.trim())
  const ready = mode === "existing" ? Boolean(queueId) : Boolean(newReady)

  const submit = () => {
    if (!ready) return
    if (mode === "existing") onSubmit({ queueId })
    else
      onSubmit({
        newQueue: {
          name: name.trim(),
          description: description.trim() || undefined,
          rubricInstructions: rubric.trim(),
          feedbackKey: feedbackKey.trim(),
          feedbackDescription: feedbackDescription.trim(),
          defaultDataset: datasetId === NEW ? { newDatasetName: datasetName.trim() } : { datasetId },
        },
      })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("max-h-[90dvh] overflow-y-auto sm:max-w-lg", className)}>
        <DialogHeader>
          <DialogTitle>Add {itemCount === 1 ? "1 turn" : `${itemCount} turns`} to an annotation queue</DialogTitle>
          <DialogDescription>Label them by the queue&apos;s rubric, then save them to a dataset.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <ToggleGroup
            type="single"
            variant="outline"
            value={mode}
            onValueChange={(v) => v && setMode(v as "existing" | "new")}
            aria-label="Queue"
            className="justify-start"
          >
            <ToggleGroupItem value="existing" disabled={!queues.length}>
              Existing queue
            </ToggleGroupItem>
            <ToggleGroupItem value="new">New queue</ToggleGroupItem>
          </ToggleGroup>

          {mode === "existing" ? (
            <div className="grid gap-1.5">
              <Label htmlFor="aq-queue">Queue</Label>
              <Select value={queueId} onValueChange={setQueueId}>
                <SelectTrigger id="aq-queue">
                  <SelectValue placeholder="Select a queue" />
                </SelectTrigger>
                <SelectContent>
                  {queues.map((q) => (
                    <SelectItem key={q.id} value={q.id}>
                      {q.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <>
              <div className="grid gap-1.5">
                <Label htmlFor="aq-name">Name</Label>
                <Input id="aq-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="writes-only-business" />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="aq-description">Description</Label>
                <Input id="aq-description" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="aq-rubric">Rubric instructions</Label>
                <Textarea id="aq-rubric" rows={4} value={rubric} onChange={(e) => setRubric(e.target.value)} placeholder="The policy reviewers label by, one rule per line." />
              </div>
              <div className="grid gap-1.5 sm:grid-cols-2 sm:gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="aq-key">Feedback key (pass / fail)</Label>
                  <Input id="aq-key" value={feedbackKey} onChange={(e) => setFeedbackKey(e.target.value)} placeholder="within_scope" />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="aq-key-description">Pass means</Label>
                  <Input id="aq-key-description" value={feedbackDescription} onChange={(e) => setFeedbackDescription(e.target.value)} />
                </div>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="aq-dataset">Default dataset</Label>
                <Select value={datasetId} onValueChange={setDatasetId}>
                  <SelectTrigger id="aq-dataset">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NEW}>New dataset…</SelectItem>
                    {datasets.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {datasetId === NEW && (
                  <Input aria-label="New dataset name" value={datasetName} onChange={(e) => setDatasetName(e.target.value)} placeholder="New dataset name" />
                )}
              </div>
            </>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!ready}>
            Add to queue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
