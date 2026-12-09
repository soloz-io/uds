import type { ValueFormat } from "./interfaces"

export type { ValueFormat } from "./interfaces"

/**
 * How a measured value is shown.
 *
 * Charts, grids and stats show numbers whose meaning is set by their data: an
 * amount in one currency, a count, a fraction of a whole, or a length of time.
 * Formatting them in one place keeps a value reading the same in a chart
 * axis, a tooltip, a table cell and a stat.
 */


const DURATION_UNITS: Array<[number, string]> = [
  [86_400, "d"],
  [3_600, "h"],
  [60, "m"],
  [1, "s"],
]

/** A value as text; an absent value reads as an em dash, never as zero. */
export function formatValue(value: number | null | undefined, format: ValueFormat, options?: { compact?: boolean }): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—"
  const compact = options?.compact ? { notation: "compact" as const, maximumFractionDigits: 1 } : {}
  switch (format.kind) {
    case "currency":
      return new Intl.NumberFormat(undefined, { style: "currency", currency: format.code, ...compact }).format(value)
    case "percent":
      return new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 1 }).format(value)
    case "duration": {
      const seconds = Math.abs(value)
      for (const [size, unit] of DURATION_UNITS) {
        if (seconds >= size) return `${value < 0 ? "-" : ""}${(seconds / size).toFixed(seconds / size < 10 ? 1 : 0)}${unit}`
      }
      return "0s"
    }
    case "number":
      return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2, ...compact }).format(value)
  }
}
