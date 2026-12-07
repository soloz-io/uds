"use client"

import * as React from "react"
import { Button } from "@/components/primitives/Button"
import { Checkbox } from "@/components/primitives/Checkbox"
import { Icon } from "@/components/primitives/Icon"
import { Input } from "@/components/primitives/Input"
import { Label } from "@/components/primitives/Label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/primitives/Select"
import { Textarea } from "@/components/primitives/Textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/primitives/Card"
import { IconButton } from "@/components/composites/IconButton"
import { AppHeader } from "@/components/composites/AppHeader"
import { cn } from "@/lib/utils"

/** One feedback key reviewers give: boolean (pass/fail), categorical (named labels) or continuous (min to max). */
export interface AnnotationQueueFormRubricItem {
  key: string
  description: string
  type: "boolean" | "categorical" | "continuous"
  /** Categorical: the labels, in order. */
  categories?: string[]
  min?: number
  max?: number
  required?: boolean
}

/** Where the queue's annotated items are saved by default: an existing dataset, or a new one by name. */
export type AnnotationQueueFormDataset = { datasetId: string } | { newDatasetName: string }

export interface AnnotationQueueFormValues {
  name: string
  description: string
  pack: string
  defaultDataset: AnnotationQueueFormDataset | null
  instructions: string
  rubric: AnnotationQueueFormRubricItem[]
}

export interface AnnotationQueueFormProps {
  /** The packs the app runs: the agent a queue reviews. */
  packs: string[]
  /** Existing datasets, with the pack each is for. */
  datasets: Array<{ id: string; name: string; pack?: string }>
  onCancel?: () => void
  onCreate?: (values: AnnotationQueueFormValues) => void
  /** Editing an existing queue: the form starts from its values, and its agent can't change. */
  initial?: AnnotationQueueFormValues | null
  /** Creating is in progress: Create is disabled. */
  busy?: boolean
  /** Why the last attempt failed. */
  error?: string | null
  className?: string
}

const TYPE_TEXT = { boolean: "Boolean", categorical: "Categorical", continuous: "Continuous" } as const

const summaryOf = (r: AnnotationQueueFormRubricItem) =>
  r.type === "boolean"
    ? "Boolean · pass, fail"
    : r.type === "categorical"
      ? `Categorical · ${(r.categories ?? []).filter(Boolean).join(", ") || "no labels yet"}`
      : `Continuous · Min: ${r.min ?? 0}, Max: ${r.max ?? 1}`

const newItem = (n: number): AnnotationQueueFormRubricItem => ({ key: `feedback_${n}`, description: "", type: "boolean", required: n === 1 })

/** A section of the form, as a card: its title and help, then its fields. */
function Section({ title, help, children }: { title: string; help?: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {help && <CardDescription>{help}</CardDescription>}
      </CardHeader>
      <CardContent className="grid gap-5">{children}</CardContent>
    </Card>
  )
}

/**
 * AnnotationQueueForm Block
 *
 * "Create Annotation Queue" (LangSmith): the queue's name, description, the
 * agent (pack) it reviews and its default dataset; the instructions reviewers
 * follow; and the feedback rubric, which defines how reviewers evaluate traces:
 * one or more keys, each boolean, categorical or continuous, with instructions
 * and whether it is required.
 */
export function AnnotationQueueForm({ packs, datasets, initial, onCancel, onCreate, busy = false, error, className }: AnnotationQueueFormProps) {
  const editing = Boolean(initial)
  const [name, setName] = React.useState(initial?.name ?? "")
  const [description, setDescription] = React.useState(initial?.description ?? "")
  const [pack, setPack] = React.useState(initial?.pack ?? (packs.length === 1 ? packs[0] : ""))
  const [datasetId, setDatasetId] = React.useState(initial?.defaultDataset && "datasetId" in initial.defaultDataset ? initial.defaultDataset.datasetId : "")
  const [newDataset, setNewDataset] = React.useState<string | null>(null)
  const [instructions, setInstructions] = React.useState(initial?.instructions ?? "")
  const [rubric, setRubric] = React.useState<AnnotationQueueFormRubricItem[]>(initial?.rubric.length ? initial.rubric : [newItem(1)])
  const [open, setOpen] = React.useState<number | null>(0)

  const packDatasets = datasets.filter((d) => !d.pack || d.pack === pack)
  const update = (i: number, patch: Partial<AnnotationQueueFormRubricItem>) => setRubric((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)))

  const keyOk = (k: string) => /^[a-z][a-z0-9_]*$/.test(k)
  const itemOk = (r: AnnotationQueueFormRubricItem) =>
    keyOk(r.key) &&
    r.description.trim().length > 0 &&
    (r.type !== "categorical" || (r.categories ?? []).filter((c) => c.trim()).length >= 2) &&
    (r.type !== "continuous" || (r.min ?? 0) < (r.max ?? 1))
  const keysUnique = new Set(rubric.map((r) => r.key)).size === rubric.length
  const ready =
    name.trim() && pack && instructions.trim() && rubric.length > 0 && rubric.every(itemOk) && keysUnique && (newDataset === null || newDataset.trim())

  const create = () => {
    if (!ready || busy) return
    onCreate?.({
      name: name.trim(),
      description: description.trim(),
      pack,
      defaultDataset: newDataset !== null ? { newDatasetName: newDataset.trim() } : datasetId ? { datasetId } : null,
      instructions: instructions.trim(),
      rubric: rubric.map((r) => ({ ...r, categories: r.type === "categorical" ? (r.categories ?? []).map((c) => c.trim()).filter(Boolean) : undefined })),
    })
  }

  return (
    <div className={cn("flex h-full min-h-0 w-full flex-col bg-background", className)}>
      <AppHeader
        showSidebarToggle={false}
        title={editing ? "Edit Annotation Queue" : "Create Annotation Queue"}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onCancel}>
              Cancel
            </Button>
            <Button size="sm" onClick={create} disabled={!ready || busy}>
              {editing ? "Save" : "Create"}
            </Button>
          </div>
        }
      />
      {error && <p className="border-b px-4 py-2 text-sm text-destructive">{error}</p>}

      <div className="min-h-0 flex-1 overflow-auto p-4">
        <div className="mx-auto grid w-full max-w-3xl gap-4">
          <Section title="Basic details">
            <div className="grid gap-1.5">
              <Label htmlFor="aqf-name">Name</Label>
              <Input id="aqf-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter a name" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="aqf-description">Description</Label>
              <Textarea id="aqf-description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Enter description for your annotation queue" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="aqf-pack">Agent</Label>
              <Select
                value={pack}
                disabled={editing}
                onValueChange={(v) => {
                  setPack(v)
                  setDatasetId("")
                }}
              >
                <SelectTrigger id="aqf-pack">
                  <SelectValue placeholder={packs.length ? "Choose the pack this queue reviews" : "This app runs no pack"} />
                </SelectTrigger>
                <SelectContent>
                  {packs.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="aqf-dataset">Select a default dataset</Label>
                <Button variant="link" size="sm" className="h-auto px-0" onClick={() => setNewDataset(newDataset === null ? "" : null)} disabled={!pack}>
                  <Icon name={newDataset === null ? "plus" : "x"} size="xs" />
                  {newDataset === null ? "New Dataset" : "Choose existing"}
                </Button>
              </div>
              {newDataset === null ? (
                <Select value={datasetId} onValueChange={setDatasetId} disabled={!pack}>
                  <SelectTrigger id="aqf-dataset">
                    <SelectValue placeholder={pack ? "Choose a dataset…" : "Choose the agent first"} />
                  </SelectTrigger>
                  <SelectContent>
                    {packDatasets.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input id="aqf-dataset" value={newDataset} onChange={(e) => setNewDataset(e.target.value)} placeholder="New dataset name" />
              )}
            </div>
          </Section>

          <Section title="Instructions" help="Provide clear, actionable instructions for reviewers.">
            <Textarea
              aria-label="Instructions"
              rows={5}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Enter clear, concise and actionable instructions for reviewers."
            />
          </Section>

          <Section title="Feedback Rubric" help="Define how reviewers evaluate traces.">
            <div className="grid divide-y rounded-lg border">
              {rubric.map((r, i) => {
                const expanded = open === i
                return (
                  <div key={i} className="grid gap-3 p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-9"
                        onClick={() => setOpen(expanded ? null : i)}
                        aria-expanded={expanded}
                        aria-label={expanded ? `Collapse ${r.key}` : `Expand ${r.key}`}
                      >
                        <Icon name="chevron-right" size="xs" className={cn("transition-transform", expanded && "rotate-90")} />
                      </Button>
                      <Input
                        aria-label={`Feedback key ${i + 1}`}
                        className={cn("h-8 min-w-0 flex-1 font-mono sm:w-56 sm:flex-none", !keyOk(r.key) && "border-destructive")}
                        value={r.key}
                        onChange={(e) => update(i, { key: e.target.value })}
                      />
                      <span className="basis-full text-sm text-muted-foreground sm:basis-auto">{summaryOf(r)}</span>
                      {r.required && <span className="text-xs text-muted-foreground">· Required</span>}
                      <IconButton
                        icon="trash-2"
                        variant="ghost"
                        size="icon"
                        className="ml-auto size-9"
                        aria-label={`Remove ${r.key}`}
                        disabled={rubric.length === 1}
                        onClick={() => {
                          setRubric((x) => x.filter((_, j) => j !== i))
                          setOpen(null)
                        }}
                      />
                    </div>
                    {expanded && (
                      <div className="grid gap-3 sm:pl-11">
                        <div className="grid gap-1.5 sm:grid-cols-[12rem_minmax(0,1fr)] sm:items-end sm:gap-3">
                          <div className="grid gap-1.5">
                            <Label htmlFor={`aqf-type-${i}`}>Type</Label>
                            <Select value={r.type} onValueChange={(v) => update(i, { type: v as AnnotationQueueFormRubricItem["type"] })}>
                              <SelectTrigger id={`aqf-type-${i}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {(Object.keys(TYPE_TEXT) as Array<keyof typeof TYPE_TEXT>).map((t) => (
                                  <SelectItem key={t} value={t}>
                                    {TYPE_TEXT[t]}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          {r.type === "categorical" && (
                            <div className="grid gap-1.5">
                              <Label htmlFor={`aqf-labels-${i}`}>Labels, comma-separated</Label>
                              <Input
                                id={`aqf-labels-${i}`}
                                value={(r.categories ?? []).join(", ")}
                                onChange={(e) => update(i, { categories: e.target.value.split(",").map((c) => c.trimStart()) })}
                                placeholder="unclear, adequate, clear"
                              />
                            </div>
                          )}
                          {r.type === "continuous" && (
                            <div className="flex gap-3">
                              <div className="grid gap-1.5">
                                <Label htmlFor={`aqf-min-${i}`}>Min</Label>
                                <Input id={`aqf-min-${i}`} type="number" className="w-24" value={r.min ?? 0} onChange={(e) => update(i, { min: Number(e.target.value) })} />
                              </div>
                              <div className="grid gap-1.5">
                                <Label htmlFor={`aqf-max-${i}`}>Max</Label>
                                <Input id={`aqf-max-${i}`} type="number" className="w-24" value={r.max ?? 1} onChange={(e) => update(i, { max: Number(e.target.value) })} />
                              </div>
                            </div>
                          )}
                        </div>
                        <Textarea
                          aria-label={`Instructions for ${r.key}`}
                          rows={2}
                          value={r.description}
                          onChange={(e) => update(i, { description: e.target.value })}
                          placeholder="Write instructions for reviewers on how to assign this feedback..."
                        />
                        <label className="flex items-center gap-2 text-sm">
                          <Checkbox checked={Boolean(r.required)} onCheckedChange={(v) => update(i, { required: v === true })} />
                          Required
                        </label>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
            <div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setRubric((r) => [...r, newItem(r.length + 1)])
                  setOpen(rubric.length)
                }}
              >
                <Icon name="plus" size="xs" />
                Add feedback
              </Button>
            </div>
            {!keysUnique && <p className="text-sm text-destructive">Each feedback key must be unique.</p>}
          </Section>
        </div>
      </div>
    </div>
  )
}
