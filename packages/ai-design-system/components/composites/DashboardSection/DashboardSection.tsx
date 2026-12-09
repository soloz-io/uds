import * as React from "react"
import { cn } from "@/lib/utils"
import type { DashboardSectionProps } from "./interfaces"

/**
 * DashboardSection Composite
 *
 * A titled group on a dashboard page: a heading, an optional description, and
 * its content below.
 */
export const DashboardSection = React.memo<DashboardSectionProps>(({ title, description, children, className }) => {
  const id = React.useId()
  return (
    <section aria-labelledby={id} className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-col gap-1">
        <h2 id={id} className="text-lg font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  )
})

DashboardSection.displayName = "DashboardSection"
