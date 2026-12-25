"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { ArrowDownIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { StickToBottom, useStickToBottomContext } from "use-stick-to-bottom";

export type ConversationProps = ComponentProps<typeof StickToBottom>;

export const Conversation = ({
  className,
  initial = "instant",
  resize = "smooth",
  ...props
}: ConversationProps) => (
  <StickToBottom
    className={cn("relative flex-1 overflow-hidden", className)}
    initial={initial}
    resize={resize}
    role="log"
    {...props}
  />
);

export type ConversationContentProps = ComponentProps<
  typeof StickToBottom.Content
>;

export const ConversationContent = ({
  className,
  ...props
}: ConversationContentProps) => (
  <StickToBottom.Content className={cn("p-4", className)} {...props} />
);

export type ConversationEmptyStateProps = ComponentProps<"div"> & {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
};

export const ConversationEmptyState = ({
  className,
  title = "No messages yet",
  description = "Start a conversation to see messages here",
  icon,
  children,
  ...props
}: ConversationEmptyStateProps) => (
  <div
    className={cn(
      "flex size-full flex-col items-center justify-center gap-3 p-8 text-center",
      className
    )}
    {...props}
  >
    {children ?? (
      <>
        {icon && <div className="text-muted-foreground">{icon}</div>}
        <div className="space-y-1">
          <h3 className="font-medium text-sm">{title}</h3>
          {description && (
            <p className="text-muted-foreground text-sm">{description}</p>
          )}
        </div>
      </>
    )}
  </div>
);

export type ConversationUnreadSeparatorProps = ComponentProps<"div"> & {
  label?: string;
};

/** Marks the boundary where unread messages begin inside a conversation. */
export const ConversationUnreadSeparator = ({
  className,
  label = "Unread messages",
  ...props
}: ConversationUnreadSeparatorProps) => (
  <div
    data-unread-anchor="true"
    data-testid="unread-separator"
    role="separator"
    aria-label={label}
    className={cn(
      "my-3 flex items-center gap-3 text-xs font-medium text-primary",
      className
    )}
    {...props}
  >
    <Separator className="flex-1 bg-primary/40" />
    <span>{label}</span>
    <Separator className="flex-1 bg-primary/40" />
  </div>
);

export type ConversationScrollButtonProps = ComponentProps<typeof Button> & {
  /** Number of unread messages below the current viewport (from the session read cursor). */
  unreadCount?: number;
};

export const ConversationScrollButton = ({
  className,
  unreadCount = 0,
  "aria-label": ariaLabel,
  ...props
}: ConversationScrollButtonProps) => {
  const { isAtBottom, scrollToBottom } = useStickToBottomContext();

  const handleScrollToBottom = useCallback(() => {
    scrollToBottom();
  }, [scrollToBottom]);

  const hasUnread = unreadCount > 0;
  const label =
    ariaLabel ??
    (hasUnread
      ? `Scroll to latest message (${unreadCount} unread)`
      : "Scroll to latest message");

  return (
    !isAtBottom && (
      <Button
        className={cn(
          "absolute bottom-4 left-[50%] translate-x-[-50%] rounded-full gap-1.5",
          hasUnread ? "w-auto px-3" : "",
          className
        )}
        onClick={handleScrollToBottom}
        size={hasUnread ? "sm" : "icon"}
        type="button"
        variant="outline"
        aria-label={label}
        data-testid="conversation-scroll-button"
        {...props}
      >
        {hasUnread && (
          <span
            className="text-xs font-medium text-primary tabular-nums"
            data-testid="unread-count-badge"
          >
            {unreadCount}
          </span>
        )}
        <ArrowDownIcon className="size-4" />
      </Button>
    )
  );
};

function escapeSelectorValue(value: string): string {
  if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
    return CSS.escape(value);
  }
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function setScrollTopInstant(root: HTMLElement, top: number): void {
  const prevBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  root.scrollTop = top;
  root.style.scrollBehavior = prevBehavior;
}

export type ConversationScrollAnchorProps = {
  /** Whether the active session's history has finished loading. */
  historyLoaded: boolean;
  /** Stable id of the first unread message to anchor the viewport at on load. */
  firstUnreadMessageId?: string | null;
  /** Explicit unread-anchor resolution error (suppresses automatic scrolling and read tracking). */
  unreadAnchorError?: string | null;
  /** Number of messages currently rendered. */
  messageCount: number;
  /** Called with the last message id actually visible in the viewport. */
  onReadProgress?: (lastVisibleMessageId: string) => void;
  /** Called when an expected unread anchor element cannot be found in the DOM. */
  onUnreadAnchorError?: (error: Error) => void;
  /** Called once initial positioning for this mounted session completes. */
  onInitialPositioned?: () => void;
};

/**
 * Coordinates deterministic initial scroll positioning (unread anchor or instant
 * bottom) and actual reading progress reporting without timing delays.
 * Must be rendered inside `Conversation`.
 */
export const ConversationScrollAnchor = ({
  historyLoaded,
  firstUnreadMessageId,
  unreadAnchorError,
  messageCount,
  onReadProgress,
  onUnreadAnchorError,
  onInitialPositioned,
}: ConversationScrollAnchorProps) => {
  const { scrollRef, scrollToBottom, stopScroll } = useStickToBottomContext();
  const positionedRef = useRef(false);
  const lastReportedIdRef = useRef<string | null>(null);
  const failedAnchorRef = useRef<string | null>(null);

  const reportReadProgress = useCallback(() => {
    const root = scrollRef.current;
    if (!root || !historyLoaded || !positionedRef.current || unreadAnchorError || !onReadProgress) {
      return;
    }
    if (messageCount === 0 || root.clientHeight === 0) return;

    const elements = root.querySelectorAll<HTMLElement>("[data-last-message-id]");
    if (elements.length === 0) return;

    const rootRect = root.getBoundingClientRect();
    const atBottom = root.scrollHeight - root.scrollTop - root.clientHeight <= 70;
    let lastVisibleId: string | null = null;

    for (const el of elements) {
      const id = el.getAttribute("data-last-message-id");
      if (!id) continue;
      const rect = el.getBoundingClientRect();
      const bottomVisible = rect.bottom <= rootRect.bottom + 2;
      const tallInView =
        rect.height > rootRect.height &&
        rect.top < rootRect.bottom - 16 &&
        rect.bottom > rootRect.top + 16;
      if (bottomVisible || (atBottom && rect.top < rootRect.bottom) || tallInView) {
        lastVisibleId = id;
      }
    }

    if (lastVisibleId && lastVisibleId !== lastReportedIdRef.current) {
      lastReportedIdRef.current = lastVisibleId;
      onReadProgress(lastVisibleId);
    }
  }, [scrollRef, historyLoaded, unreadAnchorError, onReadProgress, messageCount]);

  useLayoutEffect(() => {
    const root = scrollRef.current;
    if (!root || !historyLoaded || unreadAnchorError) return;

    if (!positionedRef.current) {
      if (firstUnreadMessageId) {
        const anchor =
          root.querySelector<HTMLElement>('[data-unread-anchor="true"]') ??
          root.querySelector<HTMLElement>(
            `[data-message-id="${escapeSelectorValue(firstUnreadMessageId)}"]`,
          );
        if (!anchor) {
          if (failedAnchorRef.current !== firstUnreadMessageId) {
            failedAnchorRef.current = firstUnreadMessageId;
            onUnreadAnchorError?.(
              new Error(
                `Unread anchor element for message "${firstUnreadMessageId}" was not found in the conversation view.`,
              ),
            );
          }
          return;
        }
        stopScroll();
        const rootRect = root.getBoundingClientRect();
        const anchorRect = anchor.getBoundingClientRect();
        const offsetTop = anchorRect.top - rootRect.top + root.scrollTop;
        const maxScrollTop = Math.max(0, root.scrollHeight - root.clientHeight);
        setScrollTopInstant(root, Math.max(0, Math.min(offsetTop, maxScrollTop)));
        // Notify StickToBottom listeners that scroll position is not at bottom when content overflows.
        root.dispatchEvent(new Event("scroll"));
      } else if (messageCount > 0) {
        const maxScrollTop = Math.max(0, root.scrollHeight - root.clientHeight);
        setScrollTopInstant(root, maxScrollTop);
        root.dispatchEvent(new Event("scroll"));
        scrollToBottom({ animation: "instant" });
      }
      positionedRef.current = true;
      onInitialPositioned?.();
    }

    reportReadProgress();
  }, [
    scrollRef,
    historyLoaded,
    firstUnreadMessageId,
    unreadAnchorError,
    messageCount,
    scrollToBottom,
    stopScroll,
    onUnreadAnchorError,
    onInitialPositioned,
    reportReadProgress,
  ]);

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const handleScroll = () => reportReadProgress();
    root.addEventListener("scroll", handleScroll, { passive: true });
    return () => root.removeEventListener("scroll", handleScroll);
  }, [scrollRef, reportReadProgress]);

  return null;
};

export type ConversationOlderMessagesProps = {
  /** Older messages exist above the first one shown. */
  hasOlder: boolean;
  /** A page of older messages is being loaded. */
  loading?: boolean;
  /** Load the page before the first message shown. */
  onLoadOlder: () => void;
  /** How many messages are shown: when it grows from a load, the view is held in place. */
  messageCount: number;
};

/**
 * Loads older messages when the top of the conversation scrolls into view, and
 * keeps the view where it was when they arrive above it -- otherwise the page
 * lands on the newly loaded messages and the reader loses their place. (The
 * browser's own scroll anchoring does nothing at the very top of a scroller.)
 * Render it first inside ConversationContent.
 */
export const ConversationOlderMessages = ({
  hasOlder,
  loading = false,
  onLoadOlder,
  messageCount,
}: ConversationOlderMessagesProps) => {
  const { scrollRef } = useStickToBottomContext();
  const sentinel = useRef<HTMLDivElement | null>(null);
  // The scroller's height and offset when a load began, to restore against.
  const before = useRef<{ height: number; top: number } | null>(null);

  useEffect(() => {
    const node = sentinel.current;
    const root = scrollRef.current;
    if (!node || !root || !hasOlder) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || loading || before.current) return;
        before.current = { height: root.scrollHeight, top: root.scrollTop };
        onLoadOlder();
      },
      { root, rootMargin: "200px 0px 0px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasOlder, loading, onLoadOlder, scrollRef]);

  useLayoutEffect(() => {
    const root = scrollRef.current;
    const was = before.current;
    if (!root || !was || loading) return;
    root.scrollTop = was.top + (root.scrollHeight - was.height);
    before.current = null;
  }, [messageCount, loading, scrollRef]);

  if (!hasOlder) return null;
  return (
    <div ref={sentinel} className="flex justify-center py-2 text-xs text-muted-foreground" aria-live="polite">
      {loading ? "Loading earlier messages…" : null}
    </div>
  );
};
