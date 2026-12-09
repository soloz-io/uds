import * as React from "react"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/primitives/Chart"
import { cn } from "@/lib/utils"
import type { SeriesChartDatum, SeriesChartKind, SeriesChartProps, SeriesChartSeries } from "./interfaces"
import { formatValue, type ValueFormat } from "@/lib/value-format"

const SERIES_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"]

const formatTick = (value: string | number, xType: SeriesChartProps["xType"]) => {
  if (xType !== "date") return String(value)
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString(undefined, { month: "short", day: "numeric" })
}

/**
 * SeriesChart Composite
 *
 * One or more series over a shared horizontal axis, drawn as lines, areas,
 * bars or stacked bars. Colours come from the chart tokens in series order;
 * values read through one formatter in the axis, tooltip and legend.
 */
export const SeriesChart = React.memo<SeriesChartProps>(
  ({ kind, data, xKey, xType, series, valueFormat, ariaLabel, className }) => {
    const config = React.useMemo<ChartConfig>(
      () =>
        Object.fromEntries(
          series.map((s, i) => [s.key, { label: s.label, color: SERIES_COLORS[i % SERIES_COLORS.length] }]),
        ),
      [series],
    )
    const axes = (
      <>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey={xKey}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={24}
          tickFormatter={(v: string | number) => formatTick(v, xType)}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={56}
          tickFormatter={(v: number) => formatValue(v, valueFormat, { compact: true })}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(label: unknown) => formatTick(label as string | number, xType)}
              formatter={(value, name) => (
                <span className="flex w-full justify-between gap-4">
                  <span className="text-muted-foreground">{config[String(name)]!.label}</span>
                  <span className="font-mono tabular-nums">{formatValue(Number(value), valueFormat)}</span>
                </span>
              )}
            />
          }
        />
        {series.length > 1 && <ChartLegend content={<ChartLegendContent />} />}
      </>
    )

    return (
      <ChartContainer config={config} className={cn("h-full min-h-48 w-full", className)} role="img" aria-label={ariaLabel}>
        {kind === "line" ? (
          <LineChart data={data} accessibilityLayer>
            {axes}
            {series.map((s) => (
              <Line key={s.key} dataKey={s.key} type="monotone" stroke={`var(--color-${s.key})`} strokeWidth={2} dot={false} connectNulls={false} />
            ))}
          </LineChart>
        ) : kind === "area" ? (
          <AreaChart data={data} accessibilityLayer>
            {axes}
            {series.map((s) => (
              <Area key={s.key} dataKey={s.key} type="monotone" stroke={`var(--color-${s.key})`} fill={`var(--color-${s.key})`} fillOpacity={0.2} />
            ))}
          </AreaChart>
        ) : (
          <BarChart data={data} accessibilityLayer>
            {axes}
            {series.map((s) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                fill={`var(--color-${s.key})`}
                radius={4}
                {...(kind === "stacked_bar" ? { stackId: "stack" } : {})}
              />
            ))}
          </BarChart>
        )}
      </ChartContainer>
    )
  },
)

SeriesChart.displayName = "SeriesChart"
