"use client";

import * as React from "react";
import {
  Queue,
  QueueSection,
  QueueSectionTrigger,
  QueueSectionLabel,
  QueueSectionContent,
  QueueList,
  QueueItem,
  QueueItemContent,
  QueueItemActions,
  QueueItemAction,
} from "@/components/ai-elements/queue";
import { Button } from "@/components/primitives/Button";
import { CollapsibleTrigger } from "@/components/primitives/Collapsible";
import { Icon } from "@/components/primitives/Icon";
import { cn } from "@/lib/utils";
import type { TaskQueueProps, TaskStatus } from "./interfaces";

/**
 * TaskQueue Composite
 *
 * Displays active and queued tasks/jobs with status indicators, command previews,
 * and stop/cancel controls. Uses Queue AI element for structure, following the
 * pattern established in FileQueue.
 *
 * Supports both standalone card mode and docked mode attaching directly above PromptInput.
 * Recreates Antigravity jobs/tasks UI (inspirations/antigravity/2.1-jobs.png).
 */

const getStatusIcon = (status: TaskStatus) => {
  switch (status) {
    case "running":
      return (
        <Icon
          name="loader-2"
          size="sm"
          className="animate-spin text-muted-foreground flex-shrink-0"
        />
      );
    case "queued":
    case "pending":
      return (
        <Icon
          name="clock"
          size="sm"
          className="text-muted-foreground/60 flex-shrink-0"
        />
      );
    case "completed":
      return (
        <Icon
          name="check"
          size="sm"
          className="text-emerald-500 flex-shrink-0"
        />
      );
    case "failed":
      return (
        <Icon
          name="x"
          size="sm"
          className="text-destructive flex-shrink-0"
        />
      );
    case "cancelled":
      return (
        <Icon
          name="minus"
          size="sm"
          className="text-muted-foreground/60 flex-shrink-0"
        />
      );
    default:
      return null;
  }
};

export const TaskQueue = React.memo<TaskQueueProps>(
  ({
    tasks,
    title,
    action,
    open,
    defaultOpen = true,
    onOpenChange,
    onStop,
    onCancel,
    onRetry,
    onStopAll,
    onTaskClick,
    onQueueClick,
    variant = "standalone",
    className,
    showEmpty = false,
    emptyMessage = "No tasks in queue",
    showStop = true,
  }) => {
    const runningTasks = React.useMemo(
      () => tasks.filter((t) => t.status === "running"),
      [tasks]
    );

    const queuedTasks = React.useMemo(
      () => tasks.filter((t) => t.status === "queued" || t.status === "pending"),
      [tasks]
    );

    const displayTitle = React.useMemo(() => {
      if (title) return title;
      const parts: string[] = [];
      if (runningTasks.length > 0) {
        parts.push(
          `${runningTasks.length} task${runningTasks.length === 1 ? "" : "s"} running`
        );
      }
      if (queuedTasks.length > 0) {
        parts.push(`${queuedTasks.length} queued`);
      }
      if (parts.length > 0) {
        return parts.join(", ");
      }
      if (tasks.length > 0) {
        return `${tasks.length} task${tasks.length === 1 ? "" : "s"}`;
      }
      return emptyMessage;
    }, [title, runningTasks.length, queuedTasks.length, tasks.length, emptyMessage]);

    // Only display if at least 1 task exists or showEmpty is explicitly enabled
    if (tasks.length === 0 && !showEmpty) {
      return null;
    }

    const isDocked = variant === "docked";

    return (
      <Queue
        className={cn(
          "w-full transition-colors",
          isDocked
            ? "rounded-t-2xl rounded-b-none border-b-0 border-t border-x border-border/80 bg-card/95 backdrop-blur-md shadow-xs -mb-px p-1.5"
            : "rounded-2xl border border-border bg-card text-card-foreground shadow-sm p-1.5",
          className
        )}
      >
        <QueueSection
          defaultOpen={defaultOpen}
          open={open}
          onOpenChange={onOpenChange}
          className="w-full"
        >
          <div className="flex items-center justify-between w-full">
            {onQueueClick ? (
              <div className={cn("flex flex-1 min-w-0 items-center", isDocked ? "rounded-t-xl" : "rounded-lg")}>
                <button
                  type="button"
                  onClick={onQueueClick}
                  className={cn(
                    "flex-1 min-w-0 px-3 py-2 text-left bg-transparent hover:bg-muted/40 font-sans text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isDocked ? "rounded-tl-xl" : "rounded-l-lg"
                  )}
                >
                  {displayTitle}
                </button>
                <CollapsibleTrigger asChild>
                  <button
                    type="button"
                    aria-label="Toggle task queue"
                    className={cn(
                      "group flex items-center justify-center px-2 py-2 bg-transparent hover:bg-muted/40 text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isDocked ? "rounded-tr-xl" : "rounded-r-lg"
                    )}
                  >
                    <Icon
                      name="chevron-down"
                      size="sm"
                      className="group-data-[state=closed]:-rotate-90 transition-transform"
                      aria-hidden="true"
                    />
                  </button>
                </CollapsibleTrigger>
              </div>
            ) : (
              <QueueSectionTrigger
                className={cn(
                  "flex-1 min-w-0 px-3 py-2 bg-transparent hover:bg-muted/40 text-foreground transition-colors",
                  isDocked ? "rounded-t-xl" : "rounded-lg"
                )}
              >
                <QueueSectionLabel
                  label={displayTitle}
                  className="w-full justify-between flex-row-reverse font-sans text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors"
                />
              </QueueSectionTrigger>
            )}

            {(action || (runningTasks.length > 1 && onStopAll && showStop)) && (
              <div className="flex items-center gap-2 flex-shrink-0 mr-2 z-10">
                {action && (
                  <div onClick={(e) => e.stopPropagation()}>
                    {action}
                  </div>
                )}
                {runningTasks.length > 1 && onStopAll && showStop && (
                  <Button
                    variant="ghost"
                    size="sm"
                    type="button"
                    className="h-6 px-2 text-xs text-muted-foreground hover:text-destructive flex-shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      onStopAll();
                    }}
                  >
                    Stop all
                  </Button>
                )}
              </div>
            )}
          </div>

          <QueueSectionContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down overflow-hidden">
            <QueueList className="max-h-[260px] mt-1 -mb-0">
              {tasks.length === 0 ? (
                <div className="px-3 py-2 text-sm text-muted-foreground italic">
                  {emptyMessage}
                </div>
              ) : (
                tasks.map((task) => {
                  const handleRowClick = onTaskClick ? () => onTaskClick(task) : onQueueClick;
                  const isClickable = Boolean(handleRowClick);

                  return (
                    <QueueItem
                      key={task.id}
                      className={cn(
                        "flex flex-row items-center justify-between gap-3 px-3 py-1.5 rounded-lg text-sm transition-colors",
                        "hover:bg-muted/40 group/item",
                        isClickable && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      )}
                      onClick={isClickable ? () => handleRowClick?.() : undefined}
                      onKeyDown={
                        isClickable
                          ? (e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                handleRowClick?.();
                              }
                            }
                          : undefined
                      }
                      role={isClickable ? "button" : undefined}
                      tabIndex={isClickable ? 0 : undefined}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        {getStatusIcon(task.status)}

                        <QueueItemContent
                          className={cn("font-mono text-sm text-foreground", !isClickable && "select-all")}
                          title={task.runId ? `Run ID: ${task.runId}` : undefined}
                        >
                          {task.title || task.command}
                        </QueueItemContent>

                        {task.duration && (
                          <span className="text-xs text-muted-foreground/60 font-sans ml-1 flex-shrink-0">
                            {task.duration}
                          </span>
                        )}
                      </div>

                      <QueueItemActions>
                        {task.status === "running" && onStop && (task.showStop ?? showStop) && (
                          <QueueItemAction
                            onClick={(e) => {
                              e.stopPropagation();
                              onStop(task.id);
                            }}
                            aria-label={`Stop ${task.title || task.command}`}
                            title="Stop task"
                            className="size-6 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/60 opacity-100 group-hover:opacity-100"
                          >
                            <Icon name="circle-stop" size="sm" />
                          </QueueItemAction>
                        )}

                        {(task.status === "queued" || task.status === "pending") && onCancel && (
                          <QueueItemAction
                            onClick={(e) => {
                              e.stopPropagation();
                              onCancel(task.id);
                            }}
                            aria-label={`Cancel ${task.title || task.command}`}
                            title="Cancel task"
                            className="size-6 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/60 opacity-100 group-hover:opacity-100"
                          >
                            <Icon name="x" size="sm" />
                          </QueueItemAction>
                        )}

                        {task.status === "failed" && onRetry && (
                          <QueueItemAction
                            onClick={(e) => {
                              e.stopPropagation();
                              onRetry(task.id);
                            }}
                            aria-label={`Retry ${task.title || task.command}`}
                            title="Retry task"
                            className="size-6 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/60 opacity-100 group-hover:opacity-100"
                          >
                            <Icon name="refresh-cw" size="sm" />
                          </QueueItemAction>
                        )}
                      </QueueItemActions>
                    </QueueItem>
                  );
                })
              )}
            </QueueList>
          </QueueSectionContent>
        </QueueSection>
      </Queue>
    );
  }
);

TaskQueue.displayName = "TaskQueue";
