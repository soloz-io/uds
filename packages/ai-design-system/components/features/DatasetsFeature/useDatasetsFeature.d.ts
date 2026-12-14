import type { DatasetData } from '@/components/blocks/EvalDatasetViews';

/** A dataset in the list: its pack, size and latest run. */
export interface DatasetSummary {
  id: string;
  name: string;
  pack: string;
  examples: number;
  /** The latest run's name and each evaluator's average, e.g. "improved-2 · writes_only_business 0.92". */
  lastRun?: string | null;
}

export interface DatasetsFeatureProps {
  datasets: DatasetSummary[];
  /** The open dataset with its examples and runs; null shows the list. */
  dataset?: DatasetData | null;
  loading?: boolean;
  error?: string | null;
  onOpenDataset?: (datasetId: string) => void;
  /** Back to the list. */
  onBack?: () => void;
  /** Runs the dataset on the production instructions. */
  onRunBaseline?: (datasetId: string) => void;
  /** Runs the dataset on the improver's latest build. */
  onRunImproved?: (datasetId: string) => void;
  /** Approves the improved run against the baseline: the pull request is marked ready and CI runs. */
  onApprove?: (datasetId: string, baselineId: string, improvedId: string) => void;
  /** Opens a run's replay session (its transcript and grades) on the Evals page. */
  onOpenSession?: (sessionId: string) => void;
  /** A run of the open dataset to show, by id: a link that names one run (e.g. from a chat's task list) opens it. */
  openRunId?: string | null;
  className?: string;
}

export interface UseDatasetsFeatureReturn {
  datasets: DatasetSummary[];
  /** The open dataset with its examples and runs; null shows the list. */
  dataset?: DatasetData | null;
  loading?: boolean;
  error?: string | null;
  onOpenDataset?: (datasetId: string) => void;
  /** Back to the list. */
  onBack?: () => void;
  /** Runs the dataset on the production instructions. */
  onRunBaseline?: (datasetId: string) => void;
  /** Runs the dataset on the improver's latest build. */
  onRunImproved?: (datasetId: string) => void;
  /** Approves the improved run against the baseline: the pull request is marked ready and CI runs. */
  onApprove?: (datasetId: string, baselineId: string, improvedId: string) => void;
}

export function useDatasetsFeature(): UseDatasetsFeatureReturn;
