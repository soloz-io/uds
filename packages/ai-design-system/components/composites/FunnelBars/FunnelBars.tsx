import * as React from "react"
import { Progress } from "@/components/primitives/Progress"
import { cn } from "@/lib/utils"
import type { FunnelBarsProps, FunnelBarsStep } from "./interfaces"
import { formatValue, type ValueFormat } from "@/lib/value-format"

/**
 * FunnelBars Composite
 *
 * Ordered steps, each a bar sized by its share of the first step, with its
 * value and its conversion from the step before it.
 */
export const FunnelBars = React.memo<FunnelBarsProps>(({ steps, valueFormat, ariaLabel, className }) => {
  const first = steps[0]?.value ?? 0
  return (
    <ol className={cn("flex w-full flex-col gap-3", className)} aria-label={ariaLabel}>
      {steps.map((step, i) => {
        const share = first > 0 ? step.value / first : 0
        const previous = i > 0 ? steps[i - 1]!.value : null
        const conversion = previous !== null && previous > 0 ? step.value / previous : null
        return (
          <li key={`${i}-${step.label}`} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span className="font-medium">
                {i + 1}. {step.label}
              </span>
              <span className="font-mono tabular-nums">
                {formatValue(step.value, valueFormat)}
                {conversion !== null && (
                  <span className="ml-2 text-muted-foreground">({formatValue(conversion, { kind: "percent" })} of previous)</span>
                )}
              </span>
            </div>
            <Progress value={Math.round(share * 100)} aria-label={`${step.label}: ${formatValue(share, { kind: "percent" })} of the first step`} />
          </li>
        )
      })}
    </ol>
  )
})

FunnelBars.displayName = "FunnelBars"
