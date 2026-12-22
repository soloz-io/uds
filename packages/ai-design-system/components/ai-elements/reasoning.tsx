"use client";

import { useControllableState } from "@radix-ui/react-use-controllable-state";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { BrainIcon, ChevronDownIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { createContext, memo, useContext, useEffect, useState } from "react";
import { Shimmer } from "./shimmer";

type ReasoningContextValue = {
  isStreaming: boolean;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  duration: number;
  /** Seconds since the group started, while it runs; null when its start is unknown. */
  elapsed: number | null;
};

const ReasoningContext = createContext<ReasoningContextValue | null>(null);

export const useReasoning = () => {
  const context = useContext(ReasoningContext);
  if (!context) {
    throw new Error("Reasoning components must be used within Reasoning");
  }
  return context;
};

export type ReasoningProps = ComponentProps<typeof Collapsible> & {
  isStreaming?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  duration?: number;
  /** When the group's work started (ms since epoch), e.g. its first message's timestamp. */
  startedAt?: number;
  /** When it ended (ms since epoch); with startedAt, the duration shown once it is done. */
  endedAt?: number;
};

const AUTO_CLOSE_DELAY = 1000;
const MS_IN_S = 1000;

export const Reasoning = memo(
  ({
    className,
    isStreaming = false,
    open,
    defaultOpen = true,
    onOpenChange,
    duration: durationProp,
    startedAt,
    endedAt,
    children,
    ...props
  }: ReasoningProps) => {
    const [isOpen, setIsOpen] = useControllableState({
      prop: open,
      defaultProp: defaultOpen,
      onChange: onOpenChange,
    });
    const [duration, setDuration] = useControllableState({
      prop: durationProp,
      defaultProp: 0,
    });

    const [hasAutoClosed, setHasAutoClosed] = useState(false);
    const [startTime, setStartTime] = useState<number | null>(null);

    // Track duration when streaming starts and ends
    useEffect(() => {
      if (isStreaming) {
        if (startTime === null) {
          // Defer state update to avoid cascading renders
          const timer = setTimeout(() => {
            setStartTime(Date.now());
          }, 0);
          return () => clearTimeout(timer);
        }
      } else if (startTime !== null) {
        const calculatedDuration = Math.ceil((Date.now() - startTime) / MS_IN_S);
        // Use setTimeout to defer state updates and avoid cascading renders
        const timer = setTimeout(() => {
          setDuration(calculatedDuration);
          setStartTime(null);
        }, 0);
        return () => clearTimeout(timer);
      }
      return undefined;
    }, [isStreaming, startTime, setDuration]);

    // Auto-open when streaming starts, auto-close when streaming ends (once only)
    useEffect(() => {
      if (defaultOpen && !isStreaming && isOpen && !hasAutoClosed) {
        // Add a small delay before closing to allow user to see the content
        const timer = setTimeout(() => {
          setIsOpen(false);
          setHasAutoClosed(true);
        }, AUTO_CLOSE_DELAY);

        return () => clearTimeout(timer);
      }
      return undefined;
    }, [isStreaming, isOpen, defaultOpen, setIsOpen, hasAutoClosed]);

    // While it runs, the time since it started, ticking every second.
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
      if (!isStreaming) return undefined;
      const timer = setInterval(() => setNow(Date.now()), MS_IN_S);
      return () => clearInterval(timer);
    }, [isStreaming]);
    const runningSince = startedAt ?? startTime;
    const elapsed = isStreaming && runningSince !== null ? Math.max(0, Math.floor((now - runningSince) / MS_IN_S)) : null;
    const shownDuration =
      startedAt !== undefined && endedAt !== undefined && endedAt >= startedAt
        ? Math.max(1, Math.round((endedAt - startedAt) / MS_IN_S))
        : duration;

    const handleOpenChange = (newOpen: boolean) => {
      setIsOpen(newOpen);
    };

    return (
      <ReasoningContext.Provider
        value={{ isStreaming, isOpen, setIsOpen, duration: shownDuration, elapsed }}
      >
        <Collapsible
          className={cn("not-prose mb-4", className)}
          onOpenChange={handleOpenChange}
          open={isOpen}
          {...props}
        >
          {children}
        </Collapsible>
      </ReasoningContext.Provider>
    );
  }
);

export type ReasoningTriggerProps = ComponentProps<typeof CollapsibleTrigger>;

/** "12 seconds", "4 minutes 12 seconds", "10 minutes". */
export const formatSeconds = (total: number) => {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  const s = `${seconds} ${seconds === 1 ? "second" : "seconds"}`;
  if (minutes === 0) return s;
  const m = `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
  return seconds === 0 ? m : `${m} ${s}`;
};

export const getThinkingMessage = (isStreaming: boolean, duration?: number, elapsed?: number | null) => {
  if (isStreaming) {
    return (
      <span>
        <Shimmer duration={1}>Working…</Shimmer>
        {elapsed !== undefined && elapsed !== null ? ` ${formatSeconds(elapsed)}` : null}
      </span>
    );
  }
  if (duration === undefined || duration === 0) {
    return <span>Thought for a few seconds</span>;
  }
  return <span>Thought for {formatSeconds(duration)}</span>;
};

export const ReasoningTrigger = memo(
  ({ className, children, ...props }: ReasoningTriggerProps) => {
    const { isStreaming, isOpen, duration, elapsed } = useReasoning();

    return (
      <CollapsibleTrigger
        className={cn(
          "flex w-full items-center gap-2 text-muted-foreground text-sm transition-colors hover:text-foreground",
          className
        )}
        {...props}
      >
        {children ?? (
          <>
            <BrainIcon className="size-4" />
            {getThinkingMessage(isStreaming, duration, elapsed)}
            <ChevronDownIcon
              className={cn(
                "size-4 transition-transform",
                isOpen ? "rotate-180" : "rotate-0"
              )}
            />
          </>
        )}
      </CollapsibleTrigger>
    );
  }
);

export type ReasoningContentProps = ComponentProps<
  typeof CollapsibleContent
> & {
  children: string;
};

export const ReasoningContent = memo(
  ({ className, children, ...props }: ReasoningContentProps) => (
    <CollapsibleContent
      className={cn(
        "mt-4 text-sm",
        "data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-top-2 data-[state=open]:slide-in-from-top-2 text-muted-foreground outline-none data-[state=closed]:animate-out data-[state=open]:animate-in",
        className
      )}
      {...props}
    >
      {children}
    </CollapsibleContent>
  )
);

Reasoning.displayName = "Reasoning";
ReasoningTrigger.displayName = "ReasoningTrigger";
ReasoningContent.displayName = "ReasoningContent";
