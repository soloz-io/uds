import type { ValueFormat } from "@/lib/value-format"

export type SeriesChartKind = "line" | "area" | "bar" | "stacked_bar";

export interface SeriesChartSeries {
  /** The data field holding this series' values */
  key: string
  label: string
}

export type SeriesChartDatum = Record<string, string | number | null>;

export interface SeriesChartProps {
  kind: SeriesChartKind
  data: SeriesChartDatum[]
  /** The data field on the horizontal axis */
  xKey: string
  /** How the horizontal axis reads: calendar dates, or plain labels */
  xType: "date" | "category"
  series: SeriesChartSeries[]
  valueFormat: ValueFormat
  /** Describes the chart for screen readers */
  ariaLabel: string
  className?: string
}
