"use client";

import {
  Reasoning,
  ReasoningTrigger,
} from "@/components/ai-elements/reasoning";
import { CollapsibleContent } from "@/components/primitives/Collapsible";
import { Response } from "@/components/composites/response";
import { ToolCallDisplay } from "@/components/composites/ToolCallDisplay";
import type { ToolCall } from "@/components/composites/ToolCallDisplay";

export interface ReasoningDisplayProps {
  items: ToolCall[];
  isStreaming?: boolean;
  content?: string;
  onToolAction?: (toolCall: ToolCall, action: string) => void;
  defaultOpen?: boolean;
  /** When the group's work started and ended (ms since epoch): the label's elapsed time and duration. */
  startedAt?: number;
  endedAt?: number;
  children?: React.ReactNode;
}

export const ReasoningDisplay = ({
  items,
  isStreaming = false,
  content,
  onToolAction,
  defaultOpen = false,
  startedAt,
  endedAt,
  children,
}: ReasoningDisplayProps) => {
  if (items.length === 0 && !content && !children) return null;

  return (
    <Reasoning isStreaming={isStreaming} defaultOpen={defaultOpen} startedAt={startedAt} endedAt={endedAt}>
      <ReasoningTrigger />
      <CollapsibleContent
        className="mt-4 flex flex-col gap-2 data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-top-2 data-[state=open]:slide-in-from-top-2 text-muted-foreground outline-none data-[state=closed]:animate-out data-[state=open]:animate-in"
      >
        {content && content.trim() && (
          <div className="mb-4 min-w-0 wrap-anywhere [&_pre]:[overflow-wrap:normal]">
            <Response className="grid gap-2">{content}</Response>
          </div>
        )}
        <div className="flex flex-col gap-2 min-w-0">
          {items.map((item) => (
            <ToolCallDisplay key={item.id} toolCall={item} onToolAction={onToolAction} />
          ))}
          {children}
        </div>
      </CollapsibleContent>
    </Reasoning>
  );
};
