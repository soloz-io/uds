"use client";

import React from "react";
import type { AnalyticsDashboardView, AnalyticsPanelProvenance } from "../../schemas/analytics/index.js";

export interface AnalyticsPageContextValue {
  view: AnalyticsDashboardView;
  onControlChange: (controlId: string, optionId: string) => void;
}

export const AnalyticsPageContext = React.createContext<AnalyticsPageContextValue | null>(null);

export function usePageContext(): AnalyticsPageContextValue {
  const ctx = React.useContext(AnalyticsPageContext);
  if (!ctx) throw new Error("An analytics page component is drawn outside AnalyticsPage");
  return ctx;
}

/** A ready panel's provenance as the notes under it. */
export function footnotesOf(p: AnalyticsPanelProvenance): string[] {
  const late = Object.entries(p.lateExcluded).filter(([, n]) => n > 0);
  return [
    `Release ${p.releaseVersion}`,
    p.watermark === null ? "Build not named: the result had no rows" : `Build ${p.watermark}`,
    late.length ? `Late events left out: ${late.map(([type, n]) => `${type} ${n}`).join(", ")}` : "No late events left out",
    ...p.warnings.map((w) => `Warning: ${w}`),
  ];
}
