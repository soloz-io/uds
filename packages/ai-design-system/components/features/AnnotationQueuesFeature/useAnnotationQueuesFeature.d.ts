import type { AnnotationRubricItem } from '@/components/blocks/AnnotationReview';
import type { AnnotationQueueFormValues } from '@/components/blocks/AnnotationQueueForm';

/** A queue in the list: its counts of items to label and labeled. */
export interface AnnotationQueueSummary {
  id: string;
  name: string;
  pack?: string;
  description?: string | null;
  open: number;
  completed: number;
}

/** One turn in a queue: its input, the tools it called, its reply, and the person's annotation. */
export interface AnnotationQueueItemData {
  id: string;
  turnId: string;
  input: string;
  toolCalls: string[];
  output: string;
  status: 'pending' | 'completed';
  /** The person's value per rubric key. */
  feedback?: Record<string, number>;
  note?: string | null;
  /** Set once the item was added to a dataset. */
  datasetId?: string | null;
}

/** An open queue (LangSmith create_annotation_queue: name, description, rubric_instructions, rubric_items; a default dataset). */
export interface AnnotationQueueData {
  id: string;
  name: string;
  description?: string | null;
  /** The pack the queue reviews. */
  pack?: string;
  rubricInstructions: string;
  /** The feedback reviewers give: one or more keys, each boolean, categorical or continuous. */
  rubric: AnnotationRubricItem[];
  defaultDatasetId?: string | null;
  items: AnnotationQueueItemData[];
}

/** Where "Add to dataset" saves: an existing dataset, or a new one by name. */
export type AnnotationDatasetTarget = { datasetId: string } | { newDatasetName: string };

export interface AnnotationQueuesFeatureProps {
  queues: AnnotationQueueSummary[];
  /** The open queue; null shows the list. */
  queue?: AnnotationQueueData | null;
  /** Datasets an item can be added to, with the pack each is for. */
  datasets?: Array<{ id: string; name: string; pack?: string }>;
  /** Showing the Create Annotation Queue page. */
  creating?: boolean;
  /** The packs the app runs: the agent a new queue reviews. */
  packs?: string[];
  /** Why creating or saving the queue failed. */
  createError?: string | null;
  /** "+ Annotation Queue": opens the Create Annotation Queue page; absent hides the button. */
  onStartCreate?: () => void;
  onCancelCreate?: () => void;
  onCreateQueue?: (values: AnnotationQueueFormValues) => void;
  /** Showing the open queue's Edit page: its details, instructions and rubric. */
  editing?: boolean;
  /** "Edit queue" on the open queue; absent hides it. */
  onStartEdit?: () => void;
  onCancelEdit?: () => void;
  /** Saves the open queue's edited details, instructions and rubric. */
  onUpdateQueue?: (values: AnnotationQueueFormValues) => void;
  loading?: boolean;
  error?: string | null;
  onOpenQueue?: (queueId: string) => void;
  /** Back to the list. */
  onBack?: () => void;
  /** A value for one rubric key (null clears it), or the note. */
  onAnnotateItem?: (itemId: string, annotation: { feedback?: Record<string, number | null>; note?: string }) => void;
  /** "Next (mark as completed)". */
  onCompleteItem?: (itemId: string) => void;
  onAddItemToDataset?: (itemId: string, reference: string, target: AnnotationDatasetTarget) => void;
  className?: string;
}

export interface UseAnnotationQueuesFeatureReturn {
  queues: AnnotationQueueSummary[];
  /** The open queue; null shows the list. */
  queue?: AnnotationQueueData | null;
  /** Datasets an item can be added to, with the pack each is for. */
  datasets?: Array<{ id: string; name: string; pack?: string }>;
  /** Showing the Create Annotation Queue page. */
  creating?: boolean;
  /** The packs the app runs: the agent a new queue reviews. */
  packs?: string[];
  /** Why creating or saving the queue failed. */
  createError?: string | null;
  /** "+ Annotation Queue": opens the Create Annotation Queue page; absent hides the button. */
  onStartCreate?: () => void;
  onCancelCreate?: () => void;
  onCreateQueue?: (values: AnnotationQueueFormValues) => void;
  /** Showing the open queue's Edit page: its details, instructions and rubric. */
  editing?: boolean;
  /** "Edit queue" on the open queue; absent hides it. */
  onStartEdit?: () => void;
  onCancelEdit?: () => void;
  /** Saves the open queue's edited details, instructions and rubric. */
  onUpdateQueue?: (values: AnnotationQueueFormValues) => void;
  loading?: boolean;
  error?: string | null;
  onOpenQueue?: (queueId: string) => void;
  /** Back to the list. */
  onBack?: () => void;
  /** A value for one rubric key (null clears it), or the note. */
  onAnnotateItem?: (itemId: string, annotation: { feedback?: Record<string, number | null>; note?: string }) => void;
  /** "Next (mark as completed)". */
  onCompleteItem?: (itemId: string) => void;
  onAddItemToDataset?: (itemId: string, reference: string, target: AnnotationDatasetTarget) => void;
}

export function useAnnotationQueuesFeature(): UseAnnotationQueuesFeatureReturn;
