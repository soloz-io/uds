import * as React from "react"
import { Icon } from "@/components/primitives/Icon"
import { cn } from "@/lib/utils"

/**
 * Where one stage is: done, under way (work in progress), waiting on the
 * person, not reached yet, or stopped on an error.
 */
export type StageStatus = "completed" | "active" | "waiting" | "upcoming" | "failed"

export interface StageTrackStage {
  id: string
  label: string
  status: StageStatus
}

export interface StageTrackProps {
  stages: StageTrackStage[]
  className?: string
}

const ICON: Record<StageStatus, { name: string; className: string }> = {
  completed: { name: "check", className: "text-emerald-500" },
  active: { name: "loader-2", className: "text-amber-500 animate-spin" },
  waiting: { name: "user", className: "text-primary" },
  upcoming: { name: "circle", className: "text-muted-foreground/50" },
  failed: { name: "circle-x", className: "text-destructive" },
}

/**
 * A process's stages in a row, each marked done, under way, waiting on the
 * person, upcoming or failed, so the current step and how far along it is
 * show at a glance. Compact: it sits in a banner row.
 */
export const StageTrack = React.memo<StageTrackProps>(({ stages, className }) => (
  <ol className={cn("flex min-w-0 items-center gap-1 text-xs", className)} aria-label="Progress">
    {stages.map((stage, i) => {
      const current = stage.status === "active" || stage.status === "waiting" || stage.status === "failed"
      return (
        <li key={stage.id} className="flex shrink-0 items-center gap-1" aria-current={current ? "step" : undefined}>
          {i > 0 && <Icon name="chevron-right" className="h-3 w-3 text-muted-foreground/40" aria-hidden />}
          <span
            className={cn(
              "flex items-center gap-1 rounded-md px-1.5 py-0.5",
              current ? "border font-medium text-foreground" : stage.status === "completed" ? "text-muted-foreground" : "text-muted-foreground/60",
            )}
          >
            <Icon name={ICON[stage.status].name} className={cn("h-3 w-3", ICON[stage.status].className)} aria-hidden />
            {stage.label}
          </span>
        </li>
      )
    })}
  </ol>
))

StageTrack.displayName = "StageTrack"
