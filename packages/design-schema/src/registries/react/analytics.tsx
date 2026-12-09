"use client";

import React from "react";
import type { ComponentRegistry, ComponentRenderProps } from "@json-render/react";
import type { z } from "zod";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  DashboardSection,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "ai-design-system";

import {
  analyticsCatalog,
  analyticsPageSchemas,
  type AnalyticsPageComponentName,
} from "../../schemas/analytics/index.js";
import { footnotesOf } from "./analyticsContext.js";
import { PageControl, PagePanel } from "./analyticsPanels.js";

/**
 * Analytics registry: draws an agent's dashboard page with ai-design-system
 * components. The page names panels and controls by id; their data and values
 * come from the dashboard view in context, never from the spec.
 */

const GAP = { sm: "gap-2", md: "gap-4", lg: "gap-8" } as const;
const GRID = { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4" } as const;

type PropsOf<K extends AnalyticsPageComponentName> = z.infer<(typeof analyticsPageSchemas)[K]["props"]>;

/** A renderer for one page component, given its props as the schema types them. */
const component =
  <K extends AnalyticsPageComponentName>(render: (props: PropsOf<K>, children: React.ReactNode) => React.ReactNode) =>
  ({ element, children }: ComponentRenderProps) =>
    <>{render(element.props as PropsOf<K>, children)}</>;

export const analyticsRegistry: ComponentRegistry = {
  Stack: component<"Stack">((p, children) => <div className={`flex flex-col ${GAP[p.gap]}`}>{children}</div>),
  Grid: component<"Grid">((p, children) => <div className={`grid grid-cols-1 gap-4 ${GRID[p.columns]}`}>{children}</div>),
  Section: component<"Section">((p, children) => (
    <DashboardSection title={p.title} {...(p.description !== null ? { description: p.description } : {})}>
      {children}
    </DashboardSection>
  )),
  Tabs: component<"Tabs">((p, children) => (
    <Tabs defaultValue={p.defaultValue} className="flex flex-col gap-4">
      <TabsList>
        {p.tabs.map((t) => (
          <TabsTrigger key={t.value} value={t.value}>
            {t.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {children}
    </Tabs>
  )),
  Tab: component<"Tab">((p, children) => <TabsContent value={p.value}>{children}</TabsContent>),
  Text: component<"Text">((p) => <p className={p.tone === "muted" ? "text-sm text-muted-foreground" : "text-sm text-foreground"}>{p.text}</p>),
  Callout: component<"Callout">((p) => (
    <Alert variant="default" className={p.tone === "warning" ? "border-destructive/50" : undefined}>
      <AlertTitle>{p.title}</AlertTitle>
      <AlertDescription>{p.text}</AlertDescription>
    </Alert>
  )),
  Controls: component<"Controls">((_p, children) => <div className="flex flex-wrap items-end gap-4">{children}</div>),
  Control: component<"Control">((p) => <PageControl id={p.control} />),
  Panel: component<"Panel">((p) => <PagePanel id={p.panel} span={p.span} />),
};

export { analyticsCatalog, footnotesOf };
