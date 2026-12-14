import * as React from "react"
import {
  Tool,
  ToolHeader,
  ToolContent,
  ToolInput,
} from "@/components/ai-elements/tool"
import { ToolCallDisplay, type ToolCall } from "@/components/composites/ToolCallDisplay"
import { cn } from "@/lib/utils"
import { Response } from "@/components/composites/response"
import { MessageMedia, extractMessageMedia } from "@/components/composites/MessageMedia"

/**
 * SpecialistMessage Block
 *
 * A block component for displaying specialist agent messages with optional collapsible content.
 * Uses Tool AI element for consistent styling with tool calls.
 */

// Inline recursive type — avoids circular import with ChatPanel
type NestedSubAgent = {
  id: string
  subAgentName: string
  status: string
  input?: string | Record<string, unknown>
  output?: string
  subAgents?: NestedSubAgent[]
}

export interface SpecialistMessageData {
  id: string
  name: string
  description?: string
  icon?: React.ReactNode
  content: string
  toolCalls?: ToolCall[]
  subAgents?: NestedSubAgent[]
  status: "pending" | "active" | "completed" | "error" | "running" | "in_progress" | "stopped"
  avatarSrc?: string
  avatarName?: string
  input?: string | Record<string, unknown>
}

export interface SpecialistMessageProps {
  /**
   * Specialist message data to display
   */
  message: SpecialistMessageData
  /**
   * Whether this message is nested under an orchestrator
   */
  isNested?: boolean
  /**
   * Whether the specialist message should be open by default
   * @default false
   */
  defaultOpen?: boolean
  /**
   * Whether to show collapse/expand trigger
   * @default false
   */
  collapsible?: boolean
}

/**
 * SpecialistMessage component - displays specialist agent messages with optional collapsible content
 */
export const SpecialistMessage = React.memo<SpecialistMessageProps>(
  ({ message, isNested = false, defaultOpen = false, collapsible = true }) => {
    const [isOpen, setIsOpen] = React.useState(collapsible ? defaultOpen : true)

    // Media the message links to plays after its text, never in the middle of it.
    const { text, media } = React.useMemo(() => extractMessageMedia(message.content ?? ""), [message.content])
    const hasContent = text.trim() !== ""
    const hasToolCalls = React.useMemo(
      () => message.toolCalls !== undefined && message.toolCalls.length > 0,
      [message.toolCalls]
    )
    const hasSubAgents = React.useMemo(
      () => message.subAgents !== undefined && message.subAgents.length > 0,
      [message.subAgents]
    )

    const toolState = React.useMemo(() => {
      switch (message.status) {
        case "pending":
          return "input-streaming" as const
        case "active":
          return "input-available" as const
        case "completed":
          return "output-available" as const
        case "error":
          return "output-error" as const
        default:
          return "output-available" as const
      }
    }, [message.status])

    return (
      <Tool
        open={isOpen}
        onOpenChange={collapsible ? setIsOpen : undefined}
      >
        <ToolHeader
          title={message.name}
          type={`tool-${message.name}` as const}
          state={toolState}
          showStatus={message.status !== "stopped"}
        />

        <ToolContent>
          <div className="p-4 pt-0 flex flex-col gap-4 min-w-0 wrap-anywhere [&_pre]:[overflow-wrap:normal]">
            {message.input && (
              <ToolInput 
                input={typeof message.input === 'string' ? { task: message.input } : message.input} 
                className="p-0" 
              />
            )}

            {/* Message content */}
            {hasContent && (
              <Response
                className="size-full [&>*:first-child]:mt-0 [&>*:last-child]:mb-0"
                mode={message.status === "active" ? "streaming" : "static"}
                isAnimating={message.status === "active"}
              >
                {text}
              </Response>
            )}
            {/* Played once the message is complete: a url still streaming in is not yet a file. */}
            {message.status !== "active" && (
              <MessageMedia media={media} className={cn(hasContent && "mt-3")} />
            )}

            {/* Leaf tool calls (read_file, write_file, etc.) */}
            {hasToolCalls && (
              <div className={cn("space-y-2", hasContent && "mt-4")}>
                {message.toolCalls!.map((toolCall: ToolCall) => (
                  <ToolCallDisplay key={toolCall.id} toolCall={toolCall} />
                ))}
              </div>
            )}

            {/* Nested subagent cards (video-sequencer, motion-graphics, etc.)
                Indented with a left border to visually express hierarchy. */}
            {hasSubAgents && (
              <div className={cn("space-y-2 pl-3 border-l border-border/50", (hasContent || hasToolCalls) && "mt-4")}>
                {message.subAgents!.map((sa) => (
                  <SpecialistMessage
                    key={sa.id}
                    isNested={true}
                    message={{
                      id: sa.id,
                      name: sa.subAgentName,
                      content: typeof sa.output === 'string' ? sa.output : '',
                      status: sa.status as SpecialistMessageData['status'],
                      input: sa.input,
                      subAgents: sa.subAgents,
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </ToolContent>
      </Tool>
    )
  }
)

SpecialistMessage.displayName = "SpecialistMessage"
