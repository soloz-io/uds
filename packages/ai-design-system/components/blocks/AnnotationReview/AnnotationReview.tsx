"use client"

import * as React from "react"
import { Badge } from "@/components/primitives/Badge"
import { Button } from "@/components/primitives/Button"
import { Icon } from "@/components/primitives/Icon"
import { Input } from "@/components/primitives/Input"
import { Label } from "@/components/primitives/Label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/primitives/Select"
import { Textarea } from "@/components/primitives/Textarea"
import { UserMessage } from "@/components/composites/UserMessage"
import { OrchestratorMessage } from "@/components/composites/OrchestratorMessage"
import { ToolCallDisplay } from "@/components/composites/ToolCallDisplay"
import { cn } from "@/lib/utils"

export interface AnnotationReviewItem {
  id: string
  /** The user's message that started the turn. */
  input: string
  /** The tools the turn called, by name, in order. */
  toolCalls: string[]
  /** The agent's reply. */
  output: string
  status: "pending" | "completed"
  /** The person's value per rubric key. */
  feedback?: Record<string, number>
  note?: string | null
  /** The dataset it was added to, when it was. */
  datasetName?: string | null
}

/** One feedback key: boolean (pass/fail), categorical (named labels) or continuous (min to max). */
export interface AnnotationRubricItem {
  key: string
  description: string
  type: "boolean" | "categorical" | "continuous"
  categories: Array<{ value: number; label: string }>
  min?: number | null
  max?: number | null
  required?: boolean
}

export interface AnnotationReviewRubric {
  instructions: string
  items: AnnotationRubricItem[]
}

export interface AnnotationReviewDataset {
  id: string
  name: string
}

/** Where "Add to dataset" saves: an existing dataset, or a new one by name. */
export type AnnotationReviewDatasetChoice = { datasetId: string } | { newDatasetName: string }

export interface AnnotationReviewNavProps {
  /** 1-based position in the queue, and the queue's size. */
  position: number
  total: number
  completed?: boolean
  /** The dataset the item was added to, when it was. */
  datasetName?: string | null
  onPrevious?: () => void
  onNext?: () => void
  className?: string
}

export interface AnnotationReviewInputsProps {
  item: AnnotationReviewItem
  className?: string
}

export interface AnnotationReviewFeedbackProps {
  item: AnnotationReviewItem
  rubric: AnnotationReviewRubric
  datasets: AnnotationReviewDataset[]
  /** Preselected in "Save to". */
  defaultDatasetId?: string | null
  /** A value for one key; null clears it. */
  onFeedback?: (key: string, value: number | null) => void
  /** Saves the note when the person leaves the field. */
  onNoteChange?: (note: string) => void
  /** Saves the item with the reference the person wrote. */
  onAddToDataset?: (reference: string, target: AnnotationReviewDatasetChoice) => void
  /** "Next (mark as completed)". */
  onComplete?: () => void
  className?: string
}

const NEW = "__new__"

/** One rubric key's input: label buttons (boolean, categorical) or a number in range (continuous). */
function FeedbackField({
  itemId,
  rubricItem: r,
  value,
  onChange,
}: {
  itemId: string
  rubricItem: AnnotationRubricItem
  value: number | undefined
  onChange?: (value: number | null) => void
}) {
  const propText = value === undefined ? "" : String(value)
  const [text, setText] = React.useState(propText)
  const [prevSync, setPrevSync] = React.useState({ itemId, propText })
  if (prevSync.itemId !== itemId || prevSync.propText !== propText) {
    setPrevSync({ itemId, propText })
    setText(propText)
  }
  const id = `fb-${itemId}-${r.key}`
  return (
    <div className="grid gap-1.5">
      <div className="flex items-center gap-2">
        <span className="font-mono text-sm font-medium">{r.key}</span>
        {r.required && <Badge variant="outline">Required</Badge>}
      </div>
      <p className="whitespace-pre-wrap text-sm text-muted-foreground">{r.description}</p>
      {r.type === "continuous" ? (
        <div className="flex items-center gap-2">
          <Input
            id={id}
            aria-label={r.key}
            type="number"
            className="w-28"
            min={r.min ?? undefined}
            max={r.max ?? undefined}
            step="any"
            value={text}
            disabled={!onChange}
            onChange={(e) => setText(e.target.value)}
            onBlur={() => {
              if (text.trim() === "") return value !== undefined && onChange?.(null)
              const n = Number(text)
              if (Number.isFinite(n) && n !== value) onChange?.(n)
            }}
          />
          <span className="text-xs text-muted-foreground">
            {r.min ?? 0} to {r.max ?? 1}
          </span>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2" role="group" aria-label={r.key}>
          {r.categories.map((c) => (
            <Button
              key={c.value}
              variant={value === c.value ? "default" : "outline"}
              size="sm"
              aria-pressed={value === c.value}
              onClick={() => onChange?.(value === c.value ? null : c.value)}
              disabled={!onChange}
            >
              {c.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * AnnotationReview Block
 *
 * One item of an annotation queue (LangSmith's review view): the turn's input,
 * its tool calls collapsed by name and its reply; beside it the rubric, the
 * rubric's feedback keys and a private note. The person writes the reference
 * output (the reply, corrected) and adds the item to a dataset, then marks it
 * completed.
 */
/**
 * AnnotationReview Block: one item of an annotation queue (LangSmith's review view),
 * in parts a feature places in its layout's sections (pattern 4: split exports).
 *
 * - **AnnotationReviewNav**: "Item N of M" with previous and next, for a section's header
 * - **AnnotationReviewInputs**: the turn as the chat shows it: the user's message, its tool calls, the reply
 * - **AnnotationReviewFeedback**: the rubric and a field per key, the private note, the reference output,
 *   "Add to dataset" and "Next (mark as completed)"
 */
export function AnnotationReviewNav({ position, total, completed, datasetName, onPrevious, onNext, className }: AnnotationReviewNavProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className="text-sm font-medium">
        Item {position} of {total}
      </span>
      <Button variant="ghost" size="icon" className="size-9" onClick={onPrevious} disabled={!onPrevious || position <= 1} aria-label="Previous item">
        <Icon name="chevron-left" size="sm" />
      </Button>
      <Button variant="ghost" size="icon" className="size-9" onClick={onNext} disabled={!onNext || position >= total} aria-label="Next item">
        <Icon name="chevron-right" size="sm" />
      </Button>
      {completed && <Badge variant="secondary">Completed</Badge>}
      {datasetName && <Badge variant="outline">In {datasetName}</Badge>}
    </div>
  )
}

export function AnnotationReviewInputs({ item, className }: AnnotationReviewInputsProps) {
  return (
    <div className={cn("grid content-start gap-3 p-4", className)}>
      <UserMessage message={{ id: `${item.id}-input`, content: item.input }} />
      {item.toolCalls.map((name, i) => (
        <ToolCallDisplay key={`${name}-${i}`} toolCall={{ id: `${item.id}-tool-${i}`, name, args: {}, status: "completed" }} />
      ))}
      <OrchestratorMessage message={{ id: `${item.id}-output`, content: item.output }} />
    </div>
  )
}

export function AnnotationReviewFeedback({
  item,
  rubric,
  datasets,
  defaultDatasetId,
  onFeedback,
  onNoteChange,
  onAddToDataset,
  onComplete,
  className,
}: AnnotationReviewFeedbackProps) {
  const [showRubric, setShowRubric] = React.useState(true)
  const [reference, setReference] = React.useState(item.output)
  const defaultTarget = defaultDatasetId ?? (datasets[0]?.id ?? NEW)
  const [target, setTarget] = React.useState<string>(defaultTarget)
  const [newName, setNewName] = React.useState("")
  // The note is the person's own text while they type; it is saved when they leave the field.
  const [note, setNote] = React.useState(item.note ?? "")

  // A different item: its own reply is the starting reference.
  const [prevItemId, setPrevItemId] = React.useState(item.id)
  if (item.id !== prevItemId) {
    setPrevItemId(item.id)
    setReference(item.output)
    setNote(item.note ?? "")
    setNewName("")
  }
  const [prevTargetInputs, setPrevTargetInputs] = React.useState({
    itemId: item.id,
    defaultDatasetId,
    datasets,
  })
  if (
    prevTargetInputs.itemId !== item.id ||
    prevTargetInputs.defaultDatasetId !== defaultDatasetId ||
    prevTargetInputs.datasets !== datasets
  ) {
    setPrevTargetInputs({ itemId: item.id, defaultDatasetId, datasets })
    setTarget(defaultTarget)
  }

  const canAdd = Boolean(onAddToDataset) && reference.trim().length > 0 && (target !== NEW || newName.trim().length > 0)

  return (
    <div className={cn("flex h-full min-h-0 flex-col", className)}>
      <div className="grid min-h-0 flex-1 content-start gap-4 overflow-auto p-4">
        <div className="grid gap-1">
          <div className="text-sm font-medium">Feedback rubric</div>
          <p className={cn("whitespace-pre-wrap text-sm text-muted-foreground", !showRubric && "line-clamp-3")}>{rubric.instructions}</p>
          <Button variant="link" size="sm" className="h-auto justify-start px-0" onClick={() => setShowRubric((v) => !v)}>
            {showRubric ? "Show less" : "Show more"}
          </Button>
        </div>

        {rubric.items.map((r) => (
          <FeedbackField key={r.key} itemId={item.id} rubricItem={r} value={item.feedback?.[r.key]} onChange={onFeedback ? (v) => onFeedback(r.key, v) : undefined} />
        ))}

        <div className="grid gap-1.5">
          <Label htmlFor={`note-${item.id}`}>Note</Label>
          <p className="text-xs text-muted-foreground">Only you can see your note.</p>
          <Textarea
            id={`note-${item.id}`}
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onBlur={() => note !== (item.note ?? "") && onNoteChange?.(note)}
            placeholder="Enter text"
          />
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor={`reference-${item.id}`}>Reference output</Label>
          <p className="text-xs text-muted-foreground">The reply as it should be. It is saved with the input.</p>
          <Textarea id={`reference-${item.id}`} rows={5} value={reference} onChange={(e) => setReference(e.target.value)} />
          <Label htmlFor={`target-${item.id}`} className="mt-1">
            Save to
          </Label>
          <Select value={target} onValueChange={setTarget}>
            <SelectTrigger id={`target-${item.id}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {datasets.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.name}
                </SelectItem>
              ))}
              <SelectItem value={NEW}>New dataset…</SelectItem>
            </SelectContent>
          </Select>
          {target === NEW && <Input aria-label="New dataset name" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="New dataset name" />}
          <Button
            variant="outline"
            disabled={!canAdd}
            onClick={() => onAddToDataset?.(reference.trim(), target === NEW ? { newDatasetName: newName.trim() } : { datasetId: target })}
          >
            <Icon name="database" size="sm" />
            Add to dataset
          </Button>
        </div>
      </div>
      <div className="border-t p-4">
        <Button className="w-full" onClick={onComplete} disabled={!onComplete || item.status === "completed"}>
          Next (mark as completed)
        </Button>
      </div>
    </div>
  )
}
