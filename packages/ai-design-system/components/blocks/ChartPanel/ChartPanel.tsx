import * as React from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/primitives/Card"
import { Icon } from "@/components/primitives/Icon"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/primitives/Table"
import { FunnelBars } from "@/components/composites/FunnelBars"
import { HeatmapGrid } from "@/components/composites/HeatmapGrid"
import { LoadingShimmer } from "@/components/composites/LoadingShimmer"
import { SeriesChart } from "@/components/composites/SeriesChart"
import { cn } from "@/lib/utils"
import { formatValue } from "@/lib/value-format"
import type { ChartPanelProps, ChartPanelState } from "./interfaces"

function PanelBody({ title, state }: { title: string; state: ChartPanelState }) {
  if (state.kind === "loading") return <LoadingShimmer message={`Loading ${title}`} className="h-full" />
  if (state.kind === "unavailable") {
    return (
      <div role="status" className="flex h-full min-h-32 flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
        <Icon name="info" aria-hidden="true" />
        <span>{state.reason}</span>
      </div>
    )
  }
  const v = state.visual
  switch (v.kind) {
    case "stat":
      return (
        <p className="text-4xl font-semibold tabular-nums" aria-label={`${title}: ${formatValue(v.value, v.valueFormat)}`}>
          {formatValue(v.value, v.valueFormat)}
        </p>
      )
    case "table":
      return (
        <div className="h-full overflow-auto">
          <Table aria-label={title}>
            <TableHeader>
              <TableRow>
                {v.columns.map((c) => (
                  <TableHead key={c.key} scope="col">
                    {c.label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {v.rows.map((row, i) => (
                <TableRow key={i}>
                  {v.columns.map((c) => {
                    const cell = row[c.key]
                    return (
                      <TableCell key={c.key} className={cn(c.valueFormat && "font-mono tabular-nums")}>
                        {c.valueFormat ? formatValue(cell === null ? null : Number(cell), c.valueFormat) : cell === null ? "—" : String(cell)}
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )
    case "heatmap":
      return <HeatmapGrid rowHeader={v.rowHeader} columns={v.columns} rows={v.rows} valueFormat={v.valueFormat} max={v.max} ariaLabel={title} />
    case "funnel":
      return <FunnelBars steps={v.steps} valueFormat={v.valueFormat} ariaLabel={title} />
    default:
      return <SeriesChart kind={v.kind} data={v.data} xKey={v.xKey} xType={v.xType} series={v.series} valueFormat={v.valueFormat} ariaLabel={title} />
  }
}

/**
 * ChartPanel Block
 *
 * One titled panel: a stat, series chart, table, heatmap or funnel. It is
 * loading, ready, or unavailable with its reason, and may carry footnotes.
 * It fills the width of whatever places it.
 */
export const ChartPanel = React.memo<ChartPanelProps>(({ title, description, state, footnotes, className }) => (
  <Card className={cn("flex h-full min-h-64 flex-col", className)} aria-busy={state.kind === "loading"}>
    <CardHeader>
      <CardTitle>{title}</CardTitle>
      {description && <CardDescription>{description}</CardDescription>}
    </CardHeader>
    <CardContent className="min-h-0 flex-1">
      <PanelBody title={title} state={state} />
    </CardContent>
    {footnotes && footnotes.length > 0 && (
      <CardFooter className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {footnotes.map((note) => (
          <span key={note}>{note}</span>
        ))}
      </CardFooter>
    )}
  </Card>
))

ChartPanel.displayName = "ChartPanel"
