"use client";

import { describeAnalyticsPage, validateAnalyticsPage } from "../../schemas/analytics/index.js";
import { analyticsCatalog, analyticsRegistry, footnotesOf } from "../../registries/react/analytics.js";
import { AnalyticsPage, type AnalyticsPageProps } from "../../registries/react/AnalyticsPage.js";

export type { AnalyticsPageProps };
export { AnalyticsPage, footnotesOf, validateAnalyticsPage };
export type {
  AnalyticsControlView,
  AnalyticsDashboardView,
  AnalyticsPageComponentName,
  AnalyticsPageValidation,
  AnalyticsPageSpec,
  AnalyticsPanelData,
  AnalyticsPanelProvenance,
} from "../../schemas/analytics/index.js";

/**
 * The analytics preset (Waypoint ADR-078 §1): the components an agent designs
 * a business dashboard's page with, their React registry, and the prompt that
 * describes them. A page places declared panels and controls only; it never
 * carries data.
 */
export const analyticsPreset = {
  catalog: analyticsCatalog,

  /** React registry: prefer <AnalyticsPage view={...} onControlChange={...} />, which supplies the panels' data */
  registry: analyticsRegistry,

  /**
   * Describes the page components, for the agent that designs pages. Unlike
   * the generic prompt, it offers no state binding, actions, visibility or
   * repeat: an analytics page has none of them.
   */
  getSystemPrompt(): string {
    return describeAnalyticsPage();
  },
};
