import * as React from "react"
import { Button } from "@/components/primitives/Button"
import { Icon } from "@/components/primitives/Icon"
import { cn } from "@/lib/utils"

export interface AttentionAction {
  label: string
  onClick: () => void
  /** primary (default): the main action of the row; secondary: an alternative. */
  variant?: "primary" | "secondary"
  /** Set when the action can't be taken now: it is disabled, saying why. */
  disabledReason?: string | null
}

/** One thing that needs the person: what, for which group (e.g. a pack), and what to do. */
export interface AttentionItem {
  id: string
  group: string
  message: string
  actions: AttentionAction[]
}

/** Work under way that needs nothing from the person, with its progress. */
export interface AttentionProgress {
  id: string
  group: string
  message: string
}

export interface AttentionListProps {
  items: AttentionItem[]
  inProgress?: AttentionProgress[]
  /** Shown in place of the list when everything is resolved. */
  complete?: { title: string; message: string } | null
  /** Rows shown before "and N more"; defaults to 2. */
  maxVisible?: number
  title?: string
  className?: string
}

/**
 * What needs the person, grouped by what it concerns, each with its action;
 * then the work in progress, which needs nothing; or, when nothing is left,
 * that everything is complete. Compact: it sits above a page's content.
 */
export const AttentionList = React.memo<AttentionListProps>(
  ({ items, inProgress = [], complete, maxVisible = 2, title = "Needs your attention", className }) => {
    const [expanded, setExpanded] = React.useState(false)
    if (complete && !items.length && !inProgress.length) {
      return (
        <div className={cn("flex items-center gap-2 border-b bg-muted/40 px-4 py-2 text-sm", className)} role="status">
          <Icon name="check-circle" className="h-4 w-4 text-emerald-500" aria-hidden />
          <span className="font-medium">{complete.title}</span>
          <span className="text-muted-foreground">{complete.message}</span>
        </div>
      )
    }
    if (!items.length && !inProgress.length) return null
    const shown = expanded ? items : items.slice(0, maxVisible)
    const hidden = items.length - shown.length
    return (
      <div className={cn("grid gap-1 border-b bg-muted/40 px-4 py-2 text-sm", className)}>
        {items.length > 0 && (
          <>
            <div className="text-xs font-medium text-muted-foreground">{title}</div>
            {shown.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <span className="w-40 shrink-0 truncate font-medium" title={item.group}>
                  {item.group}
                </span>
                <span className="min-w-0 flex-1 truncate" title={item.message}>
                  {item.message}
                </span>
                <div className="flex shrink-0 gap-1">
                  {item.actions.map((a) => (
                    <span key={a.label} title={a.disabledReason ?? undefined}>
                      <Button
                        size="sm"
                        variant="link"
                        className="h-7 px-1 text-xs"
                        disabled={Boolean(a.disabledReason)}
                        onClick={a.onClick}
                      >
                        {a.label}
                      </Button>
                    </span>
                  ))}
                </div>
              </div>
            ))}
            {(hidden > 0 || expanded) && items.length > maxVisible && (
              <button type="button" className="self-start text-xs text-muted-foreground underline" onClick={() => setExpanded(!expanded)}>
                {expanded ? "Show less" : `and ${hidden} more`}
              </button>
            )}
          </>
        )}
        {inProgress.length > 0 && (
          <>
            <div className="text-xs font-medium text-muted-foreground">In progress</div>
            {inProgress.map((p) => (
              <div key={p.id} className="flex items-center gap-3 text-muted-foreground">
                <span className="w-40 shrink-0 truncate font-medium text-foreground" title={p.group}>
                  {p.group}
                </span>
                <Icon name="loader-2" className="h-3 w-3 shrink-0 animate-spin text-amber-500" aria-hidden />
                <span className="min-w-0 flex-1 truncate" title={p.message}>
                  {p.message}
                </span>
              </div>
            ))}
          </>
        )}
      </div>
    )
  },
)

AttentionList.displayName = "AttentionList"
