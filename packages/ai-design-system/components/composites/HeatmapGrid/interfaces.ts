import type { ValueFormat } from "@/lib/value-format"

export interface HeatmapGridRow {
  label: string
  /** One value per column, null where there is nothing to show */
  cells: Array<number | null>
}

export interface HeatmapGridProps {
  /** The row header's label, e.g. the grouping the rows share */
  rowHeader: string
  columns: string[]
  rows: HeatmapGridRow[]
  valueFormat: ValueFormat
  /** The value of the strongest shade, cells are shaded relative to it */
  max: number
  /** Describes the grid for screen readers */
  ariaLabel: string
  className?: string
}
