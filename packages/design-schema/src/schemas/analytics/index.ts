import { z } from "zod";
import { defineCatalog, validateSpec } from "@json-render/core";
import { schema } from "@json-render/react/schema";
import type { ChartPanelVisual } from "ai-design-system";

/**
 * Analytics page schemas: the components an agent designs a business
 * dashboard's page with (Waypoint ADR-078 §1).
 *
 * A page only places the dashboard's declared panels and controls, in
 * sections, grids and tabs, with text between them. It carries no data, no
 * query and no action: every number comes from the panel the page names.
 *
 * Waypoint's compiler holds the authoritative copy of this vocabulary
 * (workflow-engine `analytics-page.ts`); Waypoint's
 * `validate-analytics-page-catalog` checks the two agree.
 *
 * Backend-safe: no React imports.
 */

const text = (max: number) => z.string().trim().min(1).max(max);
const columns = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);

export const analyticsPageSchemas = {
  Stack: {
    props: z.object({ gap: z.enum(["sm", "md", "lg"]) }).strict(),
    slots: ["default"],
    description: "Its children one under another. Use it as the page root and to group a note with a panel.",
    example: { gap: "lg" },
  },
  Grid: {
    props: z.object({ columns }).strict(),
    slots: ["default"],
    description: "Its children in 1 to 4 equal columns; a Panel inside spans 1 or more of them. Stacks to one column on narrow screens.",
    example: { columns: 3 },
  },
  Section: {
    props: z.object({ title: text(120), description: text(300).nullable() }).strict(),
    slots: ["default"],
    description: "A titled group of the page, such as 'Revenue' or 'Customers'. description is one sentence or null.",
    example: { title: "Revenue", description: "What subscriptions earn, for the period above." },
  },
  Tabs: {
    props: z
      .object({
        tabs: z.array(z.object({ value: z.string().regex(/^[a-z][a-z0-9_-]*$/), label: text(60) }).strict()).min(2).max(8),
        defaultValue: z.string().min(1),
      })
      .strict(),
    slots: ["default"],
    description: "Alternative views of one subject. Its children are exactly one Tab per entry of tabs, in the same order.",
    example: { tabs: [{ value: "retention", label: "Retention" }, { value: "lifetime", label: "Lifetime" }], defaultValue: "retention" },
  },
  Tab: {
    props: z.object({ value: z.string().min(1) }).strict(),
    slots: ["default"],
    description: "One tab's content, directly inside Tabs. value matches one of its tabs.",
    example: { value: "retention" },
  },
  Text: {
    props: z.object({ text: text(2000), tone: z.enum(["default", "muted"]) }).strict(),
    description: "A paragraph that explains what a reader sees. Never put numbers in it: numbers come from panels.",
    example: { text: "Days from a subscription starting to its cancellation.", tone: "muted" },
  },
  Callout: {
    props: z.object({ title: text(120), text: text(1000), tone: z.enum(["info", "warning"]) }).strict(),
    description: "A highlighted note, such as how to read a chart or a known gap in the data.",
    example: { title: "How to read this", text: "Each row is the month a customer first ordered.", tone: "info" },
  },
  Controls: {
    props: z.object({}).strict(),
    slots: ["default"],
    description: "A row of the dashboard's controls. Its children are Control elements only. Put it above the panels it changes.",
    example: {},
  },
  Control: {
    props: z.object({ control: z.string().min(1) }).strict(),
    description: "One control the dashboard declares, by id, directly inside Controls.",
    example: { control: "period" },
  },
  Panel: {
    props: z.object({ panel: z.string().min(1), span: columns }).strict(),
    description: "One panel the dashboard declares, by id. span is how many columns of its Grid it takes, and 1 outside a Grid.",
    example: { panel: "revenue-weekly", span: 2 },
  },
} as const;

export type AnalyticsPageComponentName = keyof typeof analyticsPageSchemas;

/**
 * The page components as an agent reads them: the spec's shape, its rules, and
 * each component's purpose and example. It offers no state binding, actions,
 * visibility or repeat: an analytics page has none of them.
 */
export function describeAnalyticsPage(): string {
  const components = Object.entries(analyticsPageSchemas).map(([name, c]) => {
    const children = "slots" in c ? "takes children" : "takes no children";
    return [`### ${name}`, "", c.description, "", `Props (every key required; ${children}):`, "", "```json", JSON.stringify(c.example, null, 2), "```"].join("\n");
  });
  return [
    "# Analytics page components",
    "",
    "A dashboard page is a json-render spec: `{ root, elements }`, where each element is `{ type, props, children }` and `children` lists element keys.",
    "Element keys are lowercase. The page is a tree from `root`: every element has one parent, and every declared panel and control is placed exactly once.",
    "Elements carry only `type`, `props` and `children`: no `visible`, `on`, `repeat`, `watch` or `$state`. Numbers come only from Panel elements.",
    "",
    ...components,
  ].join("\n");
}

/** A dashboard page: a json-render spec over the analytics page components. */
export interface AnalyticsPageSpec {
  root: string;
  elements: Record<string, { type: string; props: Record<string, unknown>; children: string[] }>;
}

/** Where a ready panel's data came from. */
export interface AnalyticsPanelProvenance {
  /** The release its definition belongs to */
  releaseVersion: string;
  /** The build it read, null when the result had no rows to name it */
  watermark: string | null;
  /** Events landed after their allowed lateness and left out, by event type */
  lateExcluded: Record<string, number>;
  /** Notes about the result, such as an undefined ratio */
  warnings: string[];
}

/** One panel's result, as Waypoint's business-data returns it. */
export interface AnalyticsPanelData {
  id: string;
  title: string;
  description?: string;
  state:
    | { kind: "loading" }
    | { kind: "ready"; visual: ChartPanelVisual; provenance: AnalyticsPanelProvenance }
    /** Not drawn, and why: shown in place of the chart, never as a value */
    | { kind: "refused"; reason: string };
}

/** A control as the page draws it: its options and the value in force. */
export interface AnalyticsControlView {
  id: string;
  kind: "window" | "grain" | "filter";
  label: string;
  options: Array<{ id: string; label: string }>;
  value: string;
}

/** A dashboard as its page draws it. */
export interface AnalyticsDashboardView {
  id: string;
  title: string;
  description: string;
  page: AnalyticsPageSpec;
  controls: AnalyticsControlView[];
  panels: Record<string, AnalyticsPanelData>;
}

/** The analytics catalog: json-render's own view of the page components. */
export const analyticsCatalog = defineCatalog(schema, {
  components: analyticsPageSchemas as Parameters<typeof defineCatalog>[1]["components"],
  actions: {},
});

/** At most this many elements on one page. */
export const ANALYTICS_PAGE_MAX_ELEMENTS = 200;

const pageShape = z
  .object({
    root: z.string().min(1),
    elements: z.record(
      z.string().regex(/^[a-z][a-z0-9_-]*$/, "an element key is lowercase"),
      z.object({ type: z.string().min(1), props: z.record(z.string(), z.unknown()), children: z.array(z.string()) }).strict(),
    ),
  })
  .strict();

const issuesOf = (e: z.ZodError) => e.issues.map((i) => `${i.path.length ? `${i.path.join(".")}: ` : ""}${i.message}`);

export type AnalyticsPageValidation = { success: true; spec: AnalyticsPageSpec } | { success: false; issues: string[] };

/**
 * Checks a dashboard page completely, as Waypoint's compiler does: json-render's
 * catalog check and its structural `validateSpec` (orphans included), then each
 * element's props against its component's schema (json-render's catalog check
 * leaves props unchecked when a catalog has more than one component), the tree
 * rules, and that every declared panel and control is placed exactly once.
 */
export function validateAnalyticsPage(spec: unknown, declared: { panels: readonly string[]; controls: readonly string[] }): AnalyticsPageValidation {
  const shape = pageShape.safeParse(spec);
  if (!shape.success) return { success: false, issues: issuesOf(shape.error) };
  const page = shape.data as AnalyticsPageSpec;

  const catalog = analyticsCatalog.validate(page);
  if (!catalog.success) return { success: false, issues: issuesOf(catalog.error as z.ZodError) };
  const structure = validateSpec(page as Parameters<typeof validateSpec>[0], { checkOrphans: true });
  // json-render reports an orphan only as a warning; a page places every element.
  const issues = structure.issues.filter((i) => i.severity === "error" || i.code === "orphaned_element").map((i) => i.message);
  const keys = Object.keys(page.elements);
  if (keys.length > ANALYTICS_PAGE_MAX_ELEMENTS) issues.push(`The page has ${keys.length} elements, more than ${ANALYTICS_PAGE_MAX_ELEMENTS}.`);
  if (issues.length) return { success: false, issues };

  const parent = new Map<string, string>();
  for (const [key, el] of Object.entries(page.elements)) {
    for (const child of el.children) {
      if (child === page.root) issues.push(`Element "${key}" names the root as its child.`);
      else if (parent.has(child)) issues.push(`Element "${child}" has two parents, "${parent.get(child)}" and "${key}".`);
      else parent.set(child, key);
    }
  }
  if (issues.length) return { success: false, issues };

  const placed = { panels: new Map<string, number>(), controls: new Map<string, number>() };
  const count = (m: Map<string, number>, id: string) => m.set(id, (m.has(id) ? m.get(id)! : 0) + 1);
  for (const [key, el] of Object.entries(page.elements)) {
    const at = `Element "${key}"`;
    if (!(el.type in analyticsPageSchemas)) {
      issues.push(`${at}: "${el.type}" is not a page component (${Object.keys(analyticsPageSchemas).join(", ")}).`);
      continue;
    }
    const type = el.type as AnalyticsPageComponentName;
    const component = analyticsPageSchemas[type];
    const props = component.props.safeParse(el.props);
    if (!props.success) {
      issues.push(`${at}: ${type} props: ${issuesOf(props.error).join("; ")}.`);
      continue;
    }
    const takesChildren = "slots" in component;
    if (!takesChildren && el.children.length) issues.push(`${at}: a ${type} has no children.`);
    if (takesChildren && el.children.length === 0) issues.push(`${at}: a ${type} needs children.`);
    const childTypes = el.children.map((c) => page.elements[c]!.type);
    if (type === "Tabs" && childTypes.some((t) => t !== "Tab")) issues.push(`${at}: every child of Tabs is a Tab.`);
    if (type === "Controls" && childTypes.some((t) => t !== "Control")) issues.push(`${at}: every child of Controls is a Control.`);
    const up = parent.get(key);
    const parentType = up ? page.elements[up]!.type : null;
    if (type === "Tab" && parentType !== "Tabs") issues.push(`${at}: a Tab sits directly in Tabs.`);
    if (type === "Control" && parentType !== "Controls") issues.push(`${at}: a Control sits directly in Controls.`);

    const p = props.data as Record<string, unknown>;
    if (type === "Tabs") {
      const tabs = (p.tabs as Array<{ value: string }>).map((t) => t.value);
      const contents = el.children.map((c) => page.elements[c]!.props.value);
      if (new Set(tabs).size !== tabs.length) issues.push(`${at}: two tabs share a value.`);
      if (!tabs.includes(p.defaultValue as string)) issues.push(`${at}: defaultValue "${String(p.defaultValue)}" is not one of its tabs.`);
      if (contents.length !== tabs.length || !tabs.every((t) => contents.includes(t))) issues.push(`${at}: it needs exactly one Tab child per tab (${tabs.join(", ")}).`);
    }
    if (type === "Panel") {
      const id = p.panel as string;
      if (!declared.panels.includes(id)) issues.push(`${at}: panel "${id}" is not declared.`);
      count(placed.panels, id);
      const columns = parentType === "Grid" ? (page.elements[up!]!.props.columns as number) : 1;
      if ((p.span as number) > columns) issues.push(`${at}: it spans ${String(p.span)} columns, but ${parentType === "Grid" ? `its Grid has ${columns}` : "it is not in a Grid"}.`);
    }
    if (type === "Control") {
      const id = p.control as string;
      if (!declared.controls.includes(id)) issues.push(`${at}: control "${id}" is not declared.`);
      count(placed.controls, id);
    }
  }
  for (const id of declared.panels) {
    const n = placed.panels.has(id) ? placed.panels.get(id)! : 0;
    if (n !== 1) issues.push(`Panel "${id}" is placed ${n} times; place it exactly once.`);
  }
  for (const id of declared.controls) {
    const n = placed.controls.has(id) ? placed.controls.get(id)! : 0;
    if (n !== 1) issues.push(`Control "${id}" is placed ${n} times; place it exactly once.`);
  }
  return issues.length ? { success: false, issues } : { success: true, spec: page };
}
