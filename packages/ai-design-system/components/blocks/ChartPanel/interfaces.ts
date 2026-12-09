import type { FunnelBarsStep } from "@/components/composites/FunnelBars"
import type { HeatmapGridRow } from "@/components/composites/HeatmapGrid"
import type { SeriesChartDatum, SeriesChartKind, SeriesChartSeries } from "@/components/composites/SeriesChart"
import type { ValueFormat } from "@/lib/value-format"

/** What a ready panel draws. */
export type ChartPanelVisual =
  | { kind: "stat"; value: number | null; valueFormat: ValueFormat }
  | {
      kind: SeriesChartKind
      data: SeriesChartDatum[]
      xKey: string
      xType: "date" | "category"
      series: SeriesChartSeries[]
      valueFormat: ValueFormat
    }
  | {
      kind: "table"
      columns: Array<{ key: string; label: string; valueFormat?: ValueFormat }>
      rows: Array<Record<string, string | number | null>>
    }
  | { kind: "heatmap"; rowHeader: string; columns: string[]; rows: HeatmapGridRow[]; valueFormat: ValueFormat; max: number }
  | { kind: "funnel"; steps: FunnelBarsStep[]; valueFormat: ValueFormat };

export type ChartPanelState =
  | { kind: "loading" }
  | { kind: "ready"; visual: ChartPanelVisual }
  /** The panel can't be drawn, the reason is shown in its place, never a placeholder value */
  | { kind: "unavailable"; reason: string };

export interface ChartPanelProps {
  title: string
  description?: string
  state: ChartPanelState
  /** Short notes under the panel, e.g. where its data came from */
  footnotes?: string[]
  className?: string
}
