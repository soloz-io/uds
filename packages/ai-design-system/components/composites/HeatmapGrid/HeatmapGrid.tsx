import * as React from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/primitives/Table"
import { cn } from "@/lib/utils"
import type { HeatmapGridProps, HeatmapGridRow } from "./interfaces"
import { formatValue, type ValueFormat } from "@/lib/value-format"

const SHADES = ["bg-primary/10", "bg-primary/25", "bg-primary/40", "bg-primary/60", "bg-primary/80"] as const

const shadeOf = (value: number, max: number) => {
  if (max <= 0) return SHADES[0]
  const step = Math.min(SHADES.length - 1, Math.max(0, Math.ceil((value / max) * SHADES.length) - 1))
  return SHADES[step]
}

/**
 * HeatmapGrid Composite
 *
 * A matrix of values shaded by size: each row a group, each column a step
 * along a shared scale. Every cell shows its value as text, so the shading
 * never carries meaning alone.
 */
export const HeatmapGrid = React.memo<HeatmapGridProps>(
  ({ rowHeader, columns, rows, valueFormat, max, ariaLabel, className }) => (
    <div className={cn("w-full overflow-auto", className)}>
      <Table aria-label={ariaLabel}>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">{rowHeader}</TableHead>
            {columns.map((c) => (
              <TableHead key={c} scope="col" className="text-center">
                {c}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.label}>
              <TableHead scope="row" className="font-medium">
                {row.label}
              </TableHead>
              {row.cells.map((value, i) => (
                <TableCell
                  key={columns[i]}
                  className={cn(
                    "text-center font-mono tabular-nums",
                    value === null ? "text-muted-foreground" : shadeOf(value, max),
                    value !== null && value / (max || 1) > 0.6 && "text-primary-foreground",
                  )}
                >
                  {formatValue(value, valueFormat)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  ),
)

HeatmapGrid.displayName = "HeatmapGrid"
