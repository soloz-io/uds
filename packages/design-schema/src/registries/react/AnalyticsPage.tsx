"use client";

import React from "react";
import { JSONUIProvider, Renderer } from "@json-render/react";
import { Alert, AlertDescription, AlertTitle } from "ai-design-system";

import { validateAnalyticsPage, type AnalyticsDashboardView } from "../../schemas/analytics/index.js";
import { analyticsRegistry } from "./analytics.js";
import { AnalyticsPageContext } from "./analyticsContext.js";
import { UnknownComponent } from "./analyticsPanels.js";

export interface AnalyticsPageProps {
  /** The dashboard as business-data returns it: its page, controls in force and panel results */
  view: AnalyticsDashboardView;
  /** The viewer chose an option of a control */
  onControlChange: (controlId: string, optionId: string) => void;
}

/**
 * Draws one dashboard's page: the agent's spec, with each Panel and Control it
 * places filled from the view. Pass the result to AnalyticsDashboardFeature as
 * `page`.
 */
export function AnalyticsPage({ view, onControlChange }: AnalyticsPageProps) {
  const value = React.useMemo(() => ({ view, onControlChange }), [view, onControlChange]);
  const checked = React.useMemo(
    () => validateAnalyticsPage(view.page, { panels: Object.keys(view.panels), controls: view.controls.map((c) => c.id) }),
    [view],
  );
  if (!checked.success) {
    return (
      <Alert variant="destructive">
        <AlertTitle>This dashboard&apos;s page can&apos;t be drawn</AlertTitle>
        <AlertDescription>
          <ul className="list-disc pl-4">
            {checked.issues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </AlertDescription>
      </Alert>
    );
  }
  return (
    <AnalyticsPageContext.Provider value={value}>
      <JSONUIProvider registry={analyticsRegistry}>
        <Renderer spec={checked.spec as Parameters<typeof Renderer>[0]["spec"]} registry={analyticsRegistry} fallback={UnknownComponent} />
      </JSONUIProvider>
    </AnalyticsPageContext.Provider>
  );
}
