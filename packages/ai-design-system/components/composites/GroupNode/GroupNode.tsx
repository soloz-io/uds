"use client";

import { Handle, Position, useUpdateNodeInternals, type NodeProps } from "@xyflow/react";
import { memo, useEffect, useRef } from "react";
import { Badge } from "@/components/primitives/Badge";
import { Icon } from "@/components/primitives/Icon";
import { cn } from "@/lib/utils";

export type GroupNodeTone = "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5" | "primary" | "muted";

/** How a proposed change affects a card or a row. */
export type GroupNodeChange = "added" | "changed" | "removed";

/** A state mark on a card or row: what is live, a proposed change, a gap, attached knowledge, a rule that governs it, or a measure's Key Value Area (EBM). */
export interface GroupNodeMark {
  kind: "live" | "change" | "gap" | "decided" | "governed" | "valueArea";
  label: string;
}

/** A marker on a row, e.g. something missing. Shown as an icon with its label. */
export interface GroupNodeFlag {
  label: string;
  icon?: string;
}

export interface GroupNodeRow {
  id: string;
  label: string;
  /** Secondary text after the label, e.g. a type */
  caption?: string;
  /** DS icon registry name */
  icon?: string;
  /** Short status text shown as a badge */
  badge?: string;
  change?: GroupNodeChange;
  flag?: GroupNodeFlag;
  /** Marks shown as icons on the row, each with its label as text for assistive technology and on hover */
  marks?: GroupNodeMark[];
}

export interface GroupNodeSection {
  id: string;
  label: string;
  rows: GroupNodeRow[];
}

/** One concept: its name, a one-line definition, its owner, its state marks, and its rows. */
export interface GroupNodeCard {
  id: string;
  title: string;
  /** DS icon registry name */
  icon?: string;
  /** One line saying what it is */
  definition?: string;
  /** Who owns it */
  owner?: string;
  marks?: GroupNodeMark[];
  change?: GroupNodeChange;
  sections?: GroupNodeSection[];
}

export type GroupNodeData = {
  type: "cardGroup";
  label: string;
  /** DS icon registry name */
  icon?: string;
  /** Design-token hue of the group */
  tone?: GroupNodeTone;
  /** Shown beside the label; defaults to the number of cards */
  count?: number;
  /** How many cards the group has when only some are shown: the header reads "<shown> of <total>" */
  total?: number;
  cards: GroupNodeCard[];
  /** Only the group's header shows; edges stay attached to it */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Cards showing only their header; their rows' edges attach to it */
  collapsedCardIds?: string[];
  onCardCollapsedChange?: (cardId: string, collapsed: boolean) => void;
  /** The selected card or row */
  selectedId?: string;
  /** Cards and rows on the highlighted path */
  highlightedIds?: string[];
  onSelect?: (id: string) => void;
  /**
   * Progressive disclosure: when set, only this card shows its definition,
   * owner, marks and rows; every other card shows its title and its marks as
   * icons. On the focused card's header, and its selected or hovered row, ›
   * shows what it leads to and ‹ hides it again — each only where there is
   * something to show or hide.
   */
  focusedCardId?: string;
  /** Items (the focused card or its rows) that lead to cards not shown: they get › */
  expandableIds?: string[];
  /** Items whose downstream cards are shown: they get ‹ */
  collapsibleIds?: string[];
  onShowDownstream?: (id: string) => void;
  onHideDownstream?: (id: string) => void;
};

/** Handle ids of a card or row: edges attach to it by these. */
export const groupItemTarget = (id: string) => `${id}:in`;
export const groupItemSource = (id: string) => `${id}:out`;

const TINT: Record<GroupNodeTone, string> = {
  "chart-1": "border-[color:var(--chart-1)]/40 bg-[color:var(--chart-1)]/10",
  "chart-2": "border-[color:var(--chart-2)]/40 bg-[color:var(--chart-2)]/10",
  "chart-3": "border-[color:var(--chart-3)]/40 bg-[color:var(--chart-3)]/10",
  "chart-4": "border-[color:var(--chart-4)]/40 bg-[color:var(--chart-4)]/10",
  "chart-5": "border-[color:var(--chart-5)]/40 bg-[color:var(--chart-5)]/10",
  primary: "border-primary/40 bg-primary/10",
  muted: "border-border bg-muted/40",
};

const ICON_TONE: Record<GroupNodeTone, string> = {
  "chart-1": "text-[color:var(--chart-1)]",
  "chart-2": "text-[color:var(--chart-2)]",
  "chart-3": "text-[color:var(--chart-3)]",
  "chart-4": "text-[color:var(--chart-4)]",
  "chart-5": "text-[color:var(--chart-5)]",
  primary: "text-primary",
  muted: "text-muted-foreground",
};

const CHANGE: Record<GroupNodeChange, string> = {
  added: "border-l-2 border-l-success bg-success/10",
  changed: "border-l-2 border-l-warning bg-warning/10",
  removed: "border-l-2 border-l-destructive bg-destructive/10 line-through",
};

const CHANGE_LABEL: Record<GroupNodeChange, string> = { added: "Added", changed: "Changed", removed: "Removed" };

const MARK: Record<GroupNodeMark["kind"], { icon: string; variant: "secondary" | "info" | "warning" | "outline" }> = {
  live: { icon: "activity", variant: "secondary" },
  change: { icon: "file-diff", variant: "info" },
  gap: { icon: "warning", variant: "warning" },
  decided: { icon: "check-circle", variant: "outline" },
  governed: { icon: "shield-check", variant: "outline" },
  valueArea: { icon: "pie-chart", variant: "outline" },
};

const HANDLE = "!size-2 !min-h-0 !min-w-0 !border-0 !bg-muted-foreground/60";

/** A small control drawn at 20px with a 44px hit area. */
const CONTROL =
  "nodrag relative flex size-5 shrink-0 items-center justify-center rounded-sm after:absolute after:-inset-3 after:content-['']";

function Handles({ id }: { id: string }) {
  return (
    <>
      <Handle id={groupItemTarget(id)} type="target" position={Position.Left} isConnectable={false} className={HANDLE} />
      <Handle id={groupItemSource(id)} type="source" position={Position.Right} isConnectable={false} className={HANDLE} />
    </>
  );
}

function Reveal({ direction, onClick, label, className }: { direction: "hide" | "show"; onClick: () => void; label: string; className?: string }) {
  return (
    <button
      type="button"
      className={cn(CONTROL, "hover:bg-accent", className)}
      aria-label={label}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
    >
      <Icon name={direction === "hide" ? "chevron-left" : "chevron-right"} size="xs" aria-hidden="true" />
    </button>
  );
}

type GroupNodeProps = NodeProps & {
  data?: GroupNodeData;
  id: string;
};

/**
 * A group of one kind of thing, tinted, with a count and a collapse control;
 * inside it, a card per concept (name, one-line definition, owner, state marks)
 * with compact typed rows. Every card and row has its own handles, so edges
 * connect items of different groups. It holds no state: what is collapsed,
 * focused, selected or highlighted comes in its data. With a focused card, the
 * others show only their title and mark icons; on the focused card, › asks the
 * consumer to show what an item leads to and ‹ to hide it again.
 */
export const GroupNode = memo(({ data, id }: GroupNodeProps) => {
  const updateNodeInternals = useUpdateNodeInternals();
  const handleKey = data
    ? `${Boolean(data.collapsed)}|${data.focusedCardId ?? ""}|${(data.collapsedCardIds ?? []).join(",")}|${data.cards
        .map((c) => `${c.id}:${(c.sections ?? []).flatMap((s) => s.rows.map((r) => r.id)).join(",")}`)
        .join(";")}`
    : "";
  const didMount = useRef(false);
  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    // Handles move between row <li>s, card headers, and the group header on collapse/focus changes;
    // tell React Flow to re-measure so connected edges stay attached.
    updateNodeInternals(id);
  }, [id, handleKey, updateNodeInternals]);

  if (!data) return null;
  const tone = data.tone ?? "muted";
  const collapsedCards = new Set(data.collapsedCardIds ?? []);
  const highlighted = new Set(data.highlightedIds ?? []);
  const all = data.cards.flatMap((c) => [c.id, ...(c.sections ?? []).flatMap((s) => s.rows.map((r) => r.id))]);

  const expandable = new Set(data.expandableIds ?? []);
  const collapsible = new Set(data.collapsibleIds ?? []);
  // Only where there is something to show or hide.
  const reveal = (itemId: string, label: string, className?: string) => {
    const hide = data.onHideDownstream && collapsible.has(itemId);
    const show = data.onShowDownstream && expandable.has(itemId);
    return hide || show ? (
      <span className={cn("flex shrink-0 items-center gap-1", className)}>
        {hide && <Reveal direction="hide" onClick={() => data.onHideDownstream!(itemId)} label={`Hide what ${label} leads to`} />}
        {show && <Reveal direction="show" onClick={() => data.onShowDownstream!(itemId)} label={`Show what ${label} leads to`} />}
      </span>
    ) : null;
  };

  return (
    <div className={cn("w-72 rounded-xl border p-2 shadow-none", TINT[tone])} data-testid={`group-node-${id}`}>
      <div className="relative flex items-center gap-2 px-1 pb-2">
        {data.collapsed && all.map((itemId) => <Handles key={itemId} id={itemId} />)}
        <Icon name={data.icon ?? "layers"} size="xs" className={cn("shrink-0", ICON_TONE[tone])} aria-hidden="true" />
        <span className="truncate text-xs font-semibold">{data.label}</span>
        <span className="text-xs text-muted-foreground">
          {data.total !== undefined && data.total > data.cards.length ? `${data.cards.length} of ${data.total}` : (data.count ?? data.cards.length)}
        </span>
        <span className="flex-1" />
        <button
          type="button"
          className={cn(CONTROL, "text-muted-foreground hover:bg-accent hover:text-foreground")}
          aria-label={data.collapsed ? `Expand ${data.label}` : `Collapse ${data.label}`}
          aria-expanded={!data.collapsed}
          onClick={(event) => {
            event.stopPropagation();
            data.onCollapsedChange?.(!data.collapsed);
          }}
        >
          <Icon name={data.collapsed ? "chevron-down" : "chevron-up"} size="xs" aria-hidden="true" />
        </button>
      </div>
      {!data.collapsed && (
        <ul className="flex flex-col gap-2">
          {data.cards.map((card) => {
            const titleOnly = data.focusedCardId !== undefined && card.id !== data.focusedCardId;
            const focused = data.focusedCardId === card.id;
            const cardCollapsed = titleOnly || collapsedCards.has(card.id);
            const rows = (card.sections ?? []).flatMap((s) => s.rows);
            const selected = data.selectedId === card.id;
            return (
              <li
                key={card.id}
                className={cn(
                  "relative cursor-pointer rounded-lg border border-border bg-card shadow-xs",
                  card.change && CHANGE[card.change],
                  (selected || highlighted.has(card.id)) && "ring-2 ring-primary"
                )}
                data-testid={`group-card-${card.id}`}
                // The whole card selects it; its title button is the keyboard way in, and rows select themselves.
                onClick={(event) => {
                  event.stopPropagation();
                  data.onSelect?.(card.id);
                }}
              >
                <Handles id={card.id} />
                {cardCollapsed && rows.map((r) => <Handles key={r.id} id={r.id} />)}
                <div className="flex items-start gap-1.5 px-2 pt-2">
                  <button
                    type="button"
                    className="nodrag flex min-w-0 flex-1 items-start gap-1.5 rounded-sm text-left hover:bg-accent"
                    aria-pressed={selected}
                    onClick={(event) => {
                      event.stopPropagation();
                      data.onSelect?.(card.id);
                    }}
                  >
                    <Icon name={card.icon ?? "box"} size="xs" className={cn("mt-0.5 shrink-0", ICON_TONE[tone])} aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1">
                        <span className="truncate text-sm font-semibold" title={card.title}>
                          {card.title}
                        </span>
                        {titleOnly &&
                          card.marks?.map((mark, i) => (
                            <span key={`${mark.kind}-${i}`} className="inline-flex shrink-0 items-center text-muted-foreground" title={mark.label}>
                              <Icon name={MARK[mark.kind].icon} size="xs" aria-hidden="true" />
                              <span className="sr-only">{mark.label}</span>
                            </span>
                          ))}
                      </span>
                      {!titleOnly && card.definition && (
                        <span className="block truncate text-xs text-muted-foreground" title={card.definition}>
                          {card.definition}
                        </span>
                      )}
                      {!titleOnly && card.owner && (
                        <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                          <Icon name="bot" size="xs" aria-hidden="true" />
                          {card.owner}
                        </span>
                      )}
                    </span>
                    {card.change && <span className="sr-only">{CHANGE_LABEL[card.change]}</span>}
                  </button>
                  {focused && reveal(card.id, card.title)}
                  {!titleOnly && rows.length > 0 && (
                    <button
                      type="button"
                      className={cn(CONTROL, "text-muted-foreground hover:bg-accent hover:text-foreground")}
                      aria-label={cardCollapsed ? `Expand ${card.title}` : `Collapse ${card.title}`}
                      aria-expanded={!cardCollapsed}
                      onClick={(event) => {
                        event.stopPropagation();
                        data.onCardCollapsedChange?.(card.id, !cardCollapsed);
                      }}
                    >
                      <Icon name={cardCollapsed ? "chevron-down" : "chevron-up"} size="xs" aria-hidden="true" />
                    </button>
                  )}
                </div>
                {!titleOnly && card.marks && card.marks.length > 0 && (
                  <div className="flex flex-wrap gap-1 px-2 pt-1.5">
                    {card.marks.map((mark, i) => (
                      <Badge key={`${mark.kind}-${i}`} variant={MARK[mark.kind].variant} className="gap-1">
                        <Icon name={MARK[mark.kind].icon} size="xs" aria-hidden="true" />
                        {mark.label}
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="pb-1.5" />
                {!cardCollapsed &&
                  (card.sections ?? []).map((section) =>
                    section.rows.length === 0 ? null : (
                      <div key={section.id} role="group" aria-label={section.label} className="border-t border-border px-1 py-1">
                        <p className="flex items-center gap-1 px-1 pb-0.5 text-xs text-muted-foreground">
                          <Icon name="search" size="xs" aria-hidden="true" />
                          {section.label}
                        </p>
                        <ul>
                          {section.rows.map((row) => {
                            const isSelected = data.selectedId === row.id;
                            return (
                              <li key={row.id} className="relative">
                                <Handles id={row.id} />
                                <div
                                  className={cn(
                                    "group/row flex h-6 items-center gap-1 rounded-sm px-1 text-xs",
                                    row.change && CHANGE[row.change],
                                    highlighted.has(row.id) && "bg-primary/10 text-primary",
                                    isSelected && "bg-primary text-primary-foreground"
                                  )}
                                >
                                  <button
                                    type="button"
                                    className="nodrag flex h-full min-w-0 flex-1 items-center gap-1.5 text-left"
                                    aria-pressed={isSelected}
                                    data-testid={`group-row-${row.id}`}
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      data.onSelect?.(row.id);
                                    }}
                                  >
                                    <Icon name={row.icon ?? "dot"} size="xs" className="shrink-0 opacity-70" aria-hidden="true" />
                                    <span className="min-w-0 flex-1 truncate" title={row.label}>
                                      {row.label}
                                    </span>
                                    {row.caption && <span className="shrink-0 opacity-70">{row.caption}</span>}
                                    {row.badge && (
                                      <Badge variant="secondary" className="shrink-0">
                                        {row.badge}
                                      </Badge>
                                    )}
                                    {row.marks?.map((mark, i) => (
                                      <span key={`${mark.kind}-${i}`} className="inline-flex shrink-0 items-center opacity-80" title={mark.label}>
                                        <Icon name={MARK[mark.kind].icon} size="xs" aria-hidden="true" />
                                        <span className="sr-only">{mark.label}</span>
                                      </span>
                                    ))}
                                    {row.change && <span className="sr-only">{CHANGE_LABEL[row.change]}</span>}
                                    {row.flag && (
                                      <span className="inline-flex shrink-0 items-center text-warning" title={row.flag.label}>
                                        <Icon name={row.flag.icon ?? "warning"} size="xs" aria-hidden="true" />
                                        <span className="sr-only">{row.flag.label}</span>
                                      </span>
                                    )}
                                  </button>
                                  {focused &&
                                    reveal(
                                      row.id,
                                      row.label,
                                      isSelected ? undefined : "opacity-0 group-hover/row:opacity-100 focus-within:opacity-100"
                                    )}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )
                  )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
});

GroupNode.displayName = "GroupNode";
