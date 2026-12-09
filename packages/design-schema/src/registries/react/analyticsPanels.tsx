"use client";

import type { ComponentRenderProps } from "@json-render/react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  ChartPanel,
  DashboardControl,
  type ChartPanelState,
} from "ai-design-system";

import { footnotesOf, usePageContext } from "./analyticsContext.js";

const SPAN = { 1: "md:col-span-1", 2: "md:col-span-2", 3: "md:col-span-3", 4: "md:col-span-4" } as const;

export function PagePanel({ id, span }: { id: string; span: 1 | 2 | 3 | 4 }) {
  const { view } = usePageContext();
  const panel = view.panels[id];
  if (!panel) {
    return <ChartPanel title={id} state={{ kind: "unavailable", reason: `Panel "${id}" is not in this dashboard's results.` }} className={SPAN[span]} />;
  }
  const state: ChartPanelState =
    panel.state.kind === "ready"
      ? { kind: "ready", visual: panel.state.visual }
      : panel.state.kind === "refused"
        ? { kind: "unavailable", reason: panel.state.reason }
        : { kind: "loading" };
  return (
    <ChartPanel
      title={panel.title}
      {...(panel.description ? { description: panel.description } : {})}
      state={state}
      {...(panel.state.kind === "ready" ? { footnotes: footnotesOf(panel.state.provenance) } : {})}
      className={SPAN[span]}
    />
  );
}

export function PageControl({ id }: { id: string }) {
  const { view, onControlChange } = usePageContext();
  const control = view.controls.find((c) => c.id === id);
  if (!control) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Control not found</AlertTitle>
        <AlertDescription>{`Control "${id}" is not one of this dashboard's controls.`}</AlertDescription>
      </Alert>
    );
  }
  return (
    <DashboardControl
      label={control.label}
      options={control.options}
      value={control.value}
      variant={control.kind === "grain" ? "segmented" : "select"}
      onValueChange={(value: string) => onControlChange(control.id, value)}
    />
  );
}

/** An element whose type is not a page component: shown, never skipped. */
export function UnknownComponent({ element }: ComponentRenderProps) {
  return (
    <Alert variant="destructive">
      <AlertTitle>Unknown page component</AlertTitle>
      <AlertDescription>{`"${element.type}" is not an analytics page component.`}</AlertDescription>
    </Alert>
  );
}
