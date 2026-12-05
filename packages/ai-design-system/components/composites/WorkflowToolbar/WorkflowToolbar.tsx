"use client";

import { Badge } from "@/components/primitives/Badge";
import { Button } from "@/components/primitives/Button";
import { ButtonGroup } from "@/components/primitives/ButtonGroup";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/primitives/DropdownMenu";
import { Icon } from "@/components/primitives/Icon";
import { cn } from "@/lib/utils";
import type {
  ToolbarAction,
  WorkflowToolbarActionsProps,
  WorkflowToolbarProps,
} from "./interfaces";

// ---------------------------------------------------------------------------
// WorkflowToolbarActions — generic grouped icon buttons
// ---------------------------------------------------------------------------

/**
 * Generic toolbar actions component.
 *
 * Renders icon button groups from `actionGroups`. Each group is a `ButtonGroup`.
 * The composite handles layout only — the feature decides which buttons to include.
 */
export function WorkflowToolbarActions({
  actionGroups = [],
  className,
}: WorkflowToolbarActionsProps) {
  if (actionGroups.length === 0) return null;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {actionGroups.map((group, groupIndex) => (
        <ButtonGroup key={groupIndex} orientation="horizontal">
          {group.map((action) => {
            const hasLabel = Boolean(action.label);
            const button = (
              <Button
                key={action.id}
                className={cn(
                  "relative border disabled:[&>svg]:text-muted-foreground",
                  (!action.variant && !action.active) && "hover:bg-black/5 dark:hover:bg-white/5",
                  hasLabel && "gap-1.5 px-3",
                )}
                disabled={action.disabled || action.loading || action.switcher?.disabled}
                onClick={action.onClick}
                size={hasLabel ? "sm" : "icon"}
                title={action.title}
                aria-label={action.label ?? action.title}
                {...(action.active !== undefined ? { "aria-pressed": action.active } : {})}
                variant={action.variant ?? (action.active ? "default" : "secondary")}
              >
                {action.loading ? (
                  <Icon name="loader-2" size="sm" className="animate-spin" />
                ) : typeof action.icon === 'string' ? (
                  <Icon name={action.icon} size="sm" />
                ) : (
                  action.icon
                )}
                {hasLabel && <span>{action.label}</span>}
                {action.indicator && !action.loading && (
                  <div className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary" />
                )}
              </Button>
            );

            if (action.switcher) {
              const { switcher } = action;
              // `undefined` means the caller does not use this and keeps the old
              // selection-follows-tick behaviour. `null` means the caller DOES
              // use it and is saying none of the items is current — which must
              // mark nothing, not fall back to the selection. Collapsing those
              // two with `??` reintroduces the exact bug: a defaulted picker
              // always has a `value`, so the tick would come straight back.
              const tickValue =
                switcher.currentValue !== undefined ? switcher.currentValue : switcher.value;
              return (
                <DropdownMenu key={action.id}>
                  <DropdownMenuTrigger asChild>
                    {button}
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {switcher.items.length === 0 ? (
                      <div className="px-2 py-1.5 text-xs text-muted-foreground">
                        {switcher.placeholder ?? "No items"}
                      </div>
                    ) : (
                      switcher.items.map((item) => (
                        <DropdownMenuItem
                          key={item.value}
                          className="flex items-center justify-between gap-4 text-xs"
                          onClick={() => switcher.onValueChange(item.value)}
                        >
                          <span>{item.label}</span>
                          {/* The check states a FACT, not a cursor position.
                              `currentValue` is the item that is actually true —
                              for a snapshot picker, the one matching the
                              workspace on screen. `undefined` means the caller
                              does not use this and the check follows the
                              selection, as it always did; `null` means the
                              caller uses it and NOTHING is current, so nothing
                              is marked.

                              It used to mark `switcher.value`, the highlighted
                              row, which for a defaulted picker is always set —
                              so a tick appeared beside the newest snapshot even
                              with unsaved work, contradicting the Save button
                              next to it. */}
                          {item.value === tickValue && (
                            <Icon name="check" size="sm" className="ml-2" />
                          )}
                        </DropdownMenuItem>
                      ))
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              );
            }

            return button;
          })}
        </ButtonGroup>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// WorkflowToolbar — full toolbar row
// ---------------------------------------------------------------------------

/**
 * WorkflowToolbar composite.
 *
 * Full toolbar row:
 * - **Left**: workflow name dropdown + optional version selector
 * - **Right**: `WorkflowToolbarActions` (icon button groups)
 *
 * The feature imports this directly and places it above `WorkflowCanvas`.
 *
 * @example
 * ```tsx
 * <div className="flex h-full flex-col">
 *   <WorkflowToolbar
 *     workflowName={hook.workflowName}
 *     versions={hook.versions}
 *     currentVersionId={hook.currentVersionId}
 *     onVersionSelect={hook.onVersionSelect}
 *     actionGroups={[
 *       [
 *         { id: "undo", icon: <Undo2 className="size-4" />, title: "Undo", onClick: hook.onUndo, disabled: !hook.canUndo },
 *         { id: "redo", icon: <Redo2 className="size-4" />, title: "Redo", onClick: hook.onRedo, disabled: !hook.canRedo },
 *       ],
 *       [
 *         { id: "save", icon: <Save className="size-4" />, title: "Save", onClick: hook.onSave, loading: hook.isSaving, indicator: hook.hasUnsavedChanges },
 *         { id: "cancel", icon: <X className="size-4" />, title: "Cancel", onClick: hook.onCancel },
 *       ],
 *     ]}
 *   />
 *   <WorkflowCanvas ... />
 * </div>
 * ```
 */
export function WorkflowToolbar({
  workflowName,
  hideWorkflowName,
  versions,
  currentVersionId,
  onVersionSelect,
  actionGroups,
  className,
}: WorkflowToolbarProps) {
  const currentVersion = versions?.find((v) => v.id === currentVersionId);

  return (
    <div className={cn("flex items-center justify-between gap-4", className)}>
      {/* Left: workflow name text + version dropdown */}
      <div className="flex items-center gap-2">
        {/* Plain text title */}
        {!hideWorkflowName && workflowName && (
          <div className="flex h-9 items-center rounded-md border bg-secondary px-3 text-secondary-foreground">
            <span className="truncate font-medium text-sm">
              {workflowName}
            </span>
          </div>
        )}


        {/* Version selector — only shown when versions are provided */}
        {versions && versions.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                className="h-9 border hover:bg-black/5 dark:hover:bg-white/5"
                size="sm"
                title="Select version"
                variant="secondary"
              >
                {currentVersion?.label ?? "Version"}
                <Icon name="chevron-down" size="xs" className="ml-1 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-[220px]">
              {versions.map((v) => (
                <DropdownMenuItem
                  className="flex flex-col items-start gap-0.5"
                  key={v.id}
                  onClick={() => onVersionSelect?.(v.id)}
                >
                  <div className="flex w-full items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span>{v.label}</span>
                      {v.badge && (
                        <Badge variant={v.badgeVariant ?? "secondary"} className="text-[10px] px-1.5 py-0">
                          {v.badge}
                        </Badge>
                      )}
                    </div>
                    {v.id === currentVersionId && <Icon name="check" size="sm" className="ml-2 shrink-0" />}
                  </div>
                  {v.description && (
                    <span className="max-w-[280px] text-[11px] text-muted-foreground line-clamp-2">
                      {v.description}
                    </span>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Right: action buttons */}
      <WorkflowToolbarActions actionGroups={actionGroups} />
    </div>
  );
}
