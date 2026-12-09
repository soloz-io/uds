import type { ValueFormat } from "@/lib/value-format"

export interface FunnelBarsStep {
  label: string
  value: number
}

export interface FunnelBarsProps {
  /** Ordered steps, the first is the whole every later step is a share of */
  steps: FunnelBarsStep[]
  valueFormat: ValueFormat
  /** Describes the funnel for screen readers */
  ariaLabel: string
  className?: string
}
