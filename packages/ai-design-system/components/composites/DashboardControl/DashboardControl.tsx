import * as React from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/primitives/Select"
import { ToggleGroup, ToggleGroupItem } from "@/components/primitives/ToggleGroup"
import { cn } from "@/lib/utils"
import type { DashboardControlProps } from "./interfaces"

/**
 * DashboardControl Composite
 *
 * One setting a person viewing a dashboard changes, such as its period, its
 * grouping or a filter: a labelled dropdown, or a segmented choice when every
 * option should be visible.
 */
export const DashboardControl = React.memo<DashboardControlProps>(({ label, options, value, onValueChange, variant, className }) => {
  const id = React.useId()
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span id={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </span>
      {variant === "select" ? (
        <Select value={value} onValueChange={onValueChange}>
          <SelectTrigger aria-labelledby={id} className="min-w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((o) => (
              <SelectItem key={o.id} value={o.id}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <ToggleGroup
          type="single"
          variant="outline"
          aria-labelledby={id}
          value={value}
          onValueChange={(v: string) => {
            if (v) onValueChange(v)
          }}
        >
          {options.map((o) => (
            <ToggleGroupItem key={o.id} value={o.id} className="px-3">
              {o.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
    </div>
  )
})

DashboardControl.displayName = "DashboardControl"
