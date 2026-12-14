import type * as React from "react";

export type TaskStatus =
  | "running"
  | "queued"
  | "pending"
  | "completed"
  | "failed"
  | "cancelled";

export interface TaskItem {
  /**
   * Unique identifier for the task
   */
  id: string;
  /**
   * Command to display in monospace (e.g. "npm install")
   */
  command: string;
  /**
   * Optional title or label for the task
   */
  title?: string;
  /**
   * Current status of the task
   */
  status: TaskStatus;
  /**
   * Optional description or secondary information
   */
  description?: string;
  /**
   * Optional duration string (e.g. "2.4s" or "35s")
   */
  duration?: string;
  /**
   * Optional error message if the task failed
   */
  error?: string;
  /**
   * Optional underlying run/job identifier (e.g. for tooltip/diagnostics)
   */
  runId?: string;
  /**
   * Whether to show the stop button for this task when running
   * @default true
   */
  showStop?: boolean;
}

export interface TaskQueueProps {
  /**
   * List of tasks in the queue
   */
  tasks: TaskItem[];
  /**
   * Custom title or header text (e.g. "1 task running").
   * Defaults to auto-computed summary:
   * e.g. "1 task running", "2 tasks running", "1 task running, 2 queued"
   */
  title?: string;
  /**
   * Custom action slot rendered on the right side of the TaskQueue header (e.g. Apply button).
   */
  action?: React.ReactNode;
  /**
   * Whether the queue is expanded/open (controlled)
   */
  open?: boolean;
  /**
   * Default open state (uncontrolled, defaults to true)
   */
  defaultOpen?: boolean;
  /**
   * Callback fired when open state changes
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Callback fired when stopping a running task
   */
  onStop?: (taskId: string) => void;
  /**
   * Callback fired when cancelling a queued task
   */
  onCancel?: (taskId: string) => void;
  /**
   * Callback fired when retrying a failed task
   */
  onRetry?: (taskId: string) => void;
  /**
   * Callback fired to stop all running tasks
   */
  onStopAll?: () => void;
  /**
   * Callback fired when a task item is clicked (e.g. to inspect terminal output or logs)
   */
  onTaskClick?: (task: TaskItem) => void;
  /**
   * Callback fired when the task queue itself is clicked (e.g. for in-app navigation to a runs/evals page).
   * Clicking the header title invokes this callback while the chevron continues to toggle collapse/expand;
   * clicking a task row also invokes this callback when `onTaskClick` is not provided.
   */
  onQueueClick?: () => void;
  /**
   * Display mode:
   * - 'standalone': self-contained card with full rounded corners
   * - 'docked': attaches flush directly above PromptInput (matches 2.1-jobs.png)
   * @default 'standalone'
   */
  variant?: "standalone" | "docked";
  /**
   * Additional CSS classes
   */
  className?: string;
  /**
   * Whether to render an empty state when tasks is empty
   * @default false
   */
  showEmpty?: boolean;
  /**
   * Custom message when there are no tasks and showEmpty is true
   */
  emptyMessage?: string;
  /**
   * Whether to show the stop button for running tasks and the "Stop all" button
   * @default true
   */
  showStop?: boolean;
}
