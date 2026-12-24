import * as React from "react"
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationOlderMessages,
  ConversationScrollAnchor,
  ConversationScrollButton,
  ConversationUnreadSeparator,
  type ConversationProps,
} from "@/components/ai-elements/conversation"
import type { ToolCall, SubAgent } from "@/components/composites"
import { UserMessage, UserMessageAttachments, type UserMessageAttachment, type UserMessageSelection } from "@/components/composites/UserMessage"
import { SpecialistMessage } from "@/components/composites/SpecialistMessage"
import { OrchestratorMessage, type OrchestratorQuestionData } from "@/components/composites/OrchestratorMessage"
import { SystemMessage } from "@/components/composites/SystemMessage"
import { ToolCallDisplay } from "@/components/composites/ToolCallDisplay"
import { ReasoningDisplay } from "@/components/composites/ReasoningDisplay"

/**
 * AIConversation Section
 *
 * A section-level component specifically designed for AI agent conversations.
 * Uses the Conversation AI element with AgentMessage blocks to display
 * multi-agent workflows with tool calls and sub-agent indicators.
 *
 * Based on reference implementation from deep-agents-ui ChatInterface.
 */

type AIMessageBlock =
  | { type: 'text'; id: string; text: string }
  | { type: 'toolCall'; id: string; toolCall: ToolCall }
  | { type: 'subAgent'; id: string; subAgent: SubAgent }

// SpecialistMessage's `subAgents` prop expects string-only `output`, while
// SubAgent allows structured output — normalize recursively when nesting.
function toNestedSubAgents(
  agents?: SubAgent[]
): { id: string; subAgentName: string; status: SubAgent['status']; input?: string | Record<string, unknown>; output?: string; subAgents?: ReturnType<typeof toNestedSubAgents> }[] | undefined {
  return agents?.map((a) => ({
    id: a.id,
    subAgentName: a.subAgentName,
    status: a.status,
    input: a.input,
    output: typeof a.output === 'string' ? a.output : a.output ? JSON.stringify(a.output) : undefined,
    subAgents: toNestedSubAgents(a.subAgents),
  }));
}

interface AIMessage {
  id: string;
  type: 'human' | 'ai';
  role: string;
  content: string;
  avatarSrc?: string;
  avatarName?: string;
  toolCalls?: ToolCall[];
  subAgents?: SubAgent[];
  isLoading?: boolean;
  blocks?: AIMessageBlock[];
  checkpointId?: string;
  restoreLabel?: string;
  attachments?: UserMessageAttachment[];
  timestamp?: string;
  question?: OrchestratorQuestionData;
  selection?: UserMessageSelection;
}

export interface AIConversationProps
  extends Omit<ConversationProps, "children"> {
  /**
   * Array of AI messages to display
   */
  messages: AIMessage[]
  /**
   * Whether to show avatars for messages
   */
  showAvatars?: boolean
  /**
   * Handler for sub-agent selection
   */
  onSelectSubAgent?: (subAgent: SubAgent) => void
  /**
   * Currently selected sub-agent
   */
  selectedSubAgent?: SubAgent | null
  /**
   * Empty state configuration
   */
  emptyState?: {
    title?: string
    description?: string
    icon?: React.ReactNode
  }
  /**
   * Callback fired when a tool action (like a link click) is triggered
   */
  onToolAction?: (toolCall: ToolCall, action: string) => void
  /**
   * Custom renderer for system messages.
   * Receives the raw content string and returns a ReactNode.
   */
  renderSystemMessage?: (content: string) => React.ReactNode
  /**
   * Shows a user message as a notice: what it returns is rendered in the
   * background-notice style, marked as the user's, instead of as a chat bubble.
   * Undefined keeps the ordinary bubble. For requests an app sends in a
   * structured form — the user-side counterpart of renderSystemMessage.
   */
  renderUserMessage?: (content: string) => React.ReactNode | undefined
  /**
   * Older messages exist above the first one shown: scrolling to the top calls
   * `onLoadOlder`, and the view stays in place as they arrive.
   */
  hasOlder?: boolean
  /** A page of older messages is being loaded */
  loadingOlder?: boolean
  /** Load the page before the first message shown */
  onLoadOlder?: () => void
  /**
   * Callback fired when user restores a conversation checkpoint
   */
  /**
   * Thumbs on a settled agent reply, from the session's own user. Shown only
   * when given; a thumbs-down asks for details inline.
   */
  onMessageFeedback?: (messageId: string, rating: "positive" | "negative", details?: string) => void | Promise<void>
  onRestoreCheckpoint?: (messageId: string, checkpointId: string) => void
  /**
   * Save the workspace as it stands after an orchestrator reply.
   *
   * Paired with `onRestoreCheckpoint`: undo sits on what the user asked for,
   * save sits on what the agent produced. Omit it and no reply offers to save.
   */
  onSaveWorkspace?: () => void
  /** True when the current version is already kept — every Save reads as saved. */
  isCurrentVersionSaved?: boolean
  /** A save is in flight — the control says so and refuses a second one. */
  isSavingWorkspace?: boolean
  /** Active session identity for session-scoped scroll and unread cursor tracking. */
  sessionId?: string | null
  /** Whether the active session's history has finished loading (default: true when unread tracking is unused). */
  historyLoaded?: boolean
  /** Stable id of the first unread message to anchor on when opening a session. */
  firstUnreadMessageId?: string | null
  /** Number of unread messages below the viewport for the scroll-to-bottom button. */
  unreadCount?: number
  /** Explicit error when unread anchor or read cursor state cannot be resolved. */
  unreadAnchorError?: string | null
  /** Called with the last message id actually visible in the viewport as the user reads. */
  onReadProgress?: (lastVisibleMessageId: string) => void
  /** Called when an expected unread anchor element cannot be found in the DOM. */
  onUnreadAnchorError?: (error: Error) => void
}

/**
 * AIConversation component - displays AI agent conversations with tool calls and sub-agents
 */

/** A message timestamp as ms since epoch; undefined when it has none or it does not parse. */
const timeOf = (timestamp: string | undefined): number | undefined => {
  if (!timestamp) return undefined;
  const ms = Date.parse(timestamp);
  return Number.isNaN(ms) ? undefined : ms;
};

export const AIConversation = React.memo<AIConversationProps>(
  ({
    messages,
    showAvatars = true,
    onSelectSubAgent,
    selectedSubAgent,
    emptyState,
    onToolAction,
    renderSystemMessage,
    renderUserMessage,
    hasOlder = false,
    loadingOlder = false,
    onLoadOlder,
    onRestoreCheckpoint,
    onMessageFeedback,
    onSaveWorkspace,
    isCurrentVersionSaved,
    isSavingWorkspace,
    sessionId,
    historyLoaded = true,
    firstUnreadMessageId,
    unreadCount = 0,
    unreadAnchorError,
    onReadProgress,
    onUnreadAnchorError,
    ...conversationProps
  }) => {
    const requiresSessionIdentity =
      historyLoaded &&
      (firstUnreadMessageId !== undefined ||
        unreadAnchorError !== undefined ||
        onReadProgress !== undefined);
    const missingSessionIdentityError =
      requiresSessionIdentity && (!sessionId || sessionId.trim().length === 0)
        ? "Session identity (activeSessionId) is required for unread anchor and read-cursor tracking."
        : null;
    const [anchorDomError, setAnchorDomError] = React.useState<string | null>(null);
    const handleAnchorDomError = React.useCallback(
      (err: Error) => {
        setAnchorDomError(err.message);
        onUnreadAnchorError?.(err);
      },
      [onUnreadAnchorError],
    );
    const effectiveUnreadError =
      missingSessionIdentityError ?? unreadAnchorError ?? anchorDomError;

    const isEmpty = React.useMemo(
      () => messages.length === 0,
      [messages.length]
    )

    const emptyStateTitle = React.useMemo(
      () => emptyState?.title || "No conversation yet",
      [emptyState?.title]
    )

    const emptyStateDescription = React.useMemo(
      () =>
        emptyState?.description ||
        "Start a conversation to see AI agent interactions",
      [emptyState?.description]
    )

    const toMessageString = (content: unknown): string =>
      typeof content === 'string' ? content : ''

    const groupedMessages = React.useMemo(() => {
      const result: Array<AIMessage & { memberIds: string[] }> = [];
      let currentGroup: (AIMessage & { memberIds: string[] }) | null = null;

      for (const msg of messages) {
        if (firstUnreadMessageId && msg.id === firstUnreadMessageId) {
          currentGroup = null;
        }
        if (msg.role === "orchestrator" && !msg.question) {
          const isFinalResponse =
            !msg.isLoading &&
            (!msg.toolCalls || msg.toolCalls.length === 0) &&
            (!msg.subAgents || msg.subAgents.length === 0);

          const currentGroupHasTools =
            currentGroup &&
            ((currentGroup.toolCalls && currentGroup.toolCalls.length > 0) ||
              (currentGroup.subAgents && currentGroup.subAgents.length > 0));

          if (currentGroupHasTools && isFinalResponse) {
            currentGroup = null;
          }

          if (currentGroup) {
            currentGroup.memberIds.push(msg.id);
            if (msg.content) {
              currentGroup.content = currentGroup.content
                ? `${currentGroup.content}\n\n${msg.content}`
                : msg.content;
            }
            if (msg.toolCalls) {
              const existingToolCalls = currentGroup.toolCalls || [];
              const updatedToolCalls = [...existingToolCalls];
              for (const newCall of msg.toolCalls) {
                const existingIndex = updatedToolCalls.findIndex(tc => tc.id === newCall.id);
                if (existingIndex >= 0) {
                  updatedToolCalls[existingIndex] = newCall;
                } else {
                  updatedToolCalls.push(newCall);
                }
              }
              currentGroup.toolCalls = updatedToolCalls;
            }
            if (msg.subAgents) {
              const existingSubAgents = currentGroup.subAgents || [];
              const updatedSubAgents = [...existingSubAgents];
              for (const newAgent of msg.subAgents) {
                const existingIndex = updatedSubAgents.findIndex(a => a.id === newAgent.id);
                if (existingIndex >= 0) {
                  updatedSubAgents[existingIndex] = newAgent;
                } else {
                  if (
                    updatedSubAgents.length > 0 &&
                    updatedSubAgents[updatedSubAgents.length - 1].subAgentName === newAgent.subAgentName
                  ) {
                    const prev = updatedSubAgents[updatedSubAgents.length - 1];
                    let mergedOutput = prev.output;
                    if (newAgent.output) {
                      const prevStr = typeof prev.output === 'string' ? prev.output : (prev.output ? JSON.stringify(prev.output) : '');
                      const newStr = typeof newAgent.output === 'string' ? newAgent.output : JSON.stringify(newAgent.output);
                      mergedOutput = prevStr ? `${prevStr}\n\n${newStr}` : newStr;
                    }
                    updatedSubAgents[updatedSubAgents.length - 1] = {
                      ...newAgent,
                      id: prev.id,
                      input: prev.input,
                      output: mergedOutput
                    };
                  } else {
                    updatedSubAgents.push(newAgent);
                  }
                }
              }
              currentGroup.subAgents = updatedSubAgents;
            }
            if (msg.blocks) {
              const existingBlocks = currentGroup.blocks || [];
              const updatedBlocks = [...existingBlocks];
              for (const newBlock of msg.blocks) {
                const lastBlock = updatedBlocks[updatedBlocks.length - 1];
                if (
                  updatedBlocks.length > 0 &&
                  lastBlock.type === 'text' &&
                  newBlock.type === 'text'
                ) {
                  updatedBlocks[updatedBlocks.length - 1] = {
                    ...lastBlock,
                    text: (lastBlock.text || '') + '\n\n' + (newBlock.text || ''),
                  };
                } else {
                  const existingIndex = updatedBlocks.findIndex(b => b.id === newBlock.id && b.type === newBlock.type && b.type !== 'text');
                  if (existingIndex >= 0) {
                    updatedBlocks[existingIndex] = newBlock;
                  } else {
                    updatedBlocks.push(newBlock);
                  }
                }
              }
              currentGroup.blocks = updatedBlocks;
            }
            if (msg.checkpointId) {
              currentGroup.checkpointId = msg.checkpointId;
            }
            currentGroup.isLoading = msg.isLoading;
          } else {
            currentGroup = {
              ...msg,
              memberIds: [msg.id],
              toolCalls: msg.toolCalls ? [...msg.toolCalls] : undefined,
              subAgents: msg.subAgents ? [...msg.subAgents] : undefined,
              blocks: msg.blocks ? [...msg.blocks] : undefined,
              checkpointId: msg.checkpointId,
              restoreLabel: msg.restoreLabel,
            };
            result.push(currentGroup);
          }

          if (isFinalResponse) {
            currentGroup = null;
          }
        } else {
          currentGroup = null;
          result.push({ ...msg, memberIds: [msg.id] });
        }
      }
      return result;
    }, [messages, firstUnreadMessageId]);

  /**
   * The last orchestrator reply, and the ONLY one that may offer to save.
   *
   * Saving anchors to the most recent request, so it captures the workspace as
   * it is NOW — not as it was when some earlier reply was written. Offering the
   * control on every reply implies each one saves its own moment, which is
   * false and unrecoverable once acted on: the user would believe they had kept
   * a point they never kept.
   *
   * `isCurrentVersionSaved` is likewise one fact about the workspace, not a
   * property of each message. Rendered on every reply it read as "all of these
   * are saved"; it belongs on the single reply the save would come from.
   */
  const lastReplyIndex = React.useMemo(() => {
    for (let i = groupedMessages.length - 1; i >= 0; i--) {
      const m = groupedMessages[i]
      if (m.role === "orchestrator" || m.role === "assistant" || m.role === "question" || (!m.role && m.type === "ai")) return i
    }
    return -1
  }, [groupedMessages])

    const renderedMessages = React.useMemo(
      () =>
        groupedMessages.map((message, index) => {
          const contentStr = toMessageString(message.content)
          const lastMemberId = message.memberIds[message.memberIds.length - 1] ?? message.id
          const isUnreadStart = Boolean(firstUnreadMessageId && message.id === firstUnreadMessageId)

          const wrap = (node: React.ReactNode) => {
            if (node === null) return null
            return (
              <React.Fragment key={message.id}>
                {isUnreadStart && <ConversationUnreadSeparator />}
                <div data-message-id={message.id} data-last-message-id={lastMemberId}>
                  {node}
                </div>
              </React.Fragment>
            )
          }

          // Render based on role field
          // Notices with nothing to show never reach here (conversation view).
          if (message.role === "system") {
            return wrap(
              <SystemMessage
                message={{
                  id: message.id,
                  content: contentStr,
                  avatarName: message.avatarName,
                }}
                renderContent={renderSystemMessage}
              />
            )
          }

          if (message.role === "user") {
            // A request the app recognises reads as a notice from the user,
            // in the background-notice style, instead of a chat bubble.
            const notice = renderUserMessage ? renderUserMessage(contentStr) : undefined
            if (notice !== undefined && notice !== null) {
              return wrap(
                <SystemMessage
                  message={{ id: message.id, content: contentStr, avatarName: message.avatarName }}
                  // What the request is about (its attachments) stays with it.
                  renderContent={() =>
                    message.attachments?.length ? (
                      <div className="flex flex-col items-start gap-2">
                        {notice}
                        <UserMessageAttachments attachments={message.attachments} />
                      </div>
                    ) : (
                      notice
                    )
                  }
                  origin="user"
                />
              )
            }
            return wrap(
              <UserMessage
                message={{
                  id: message.id,
                  content: contentStr,
                  avatarSrc: message.avatarSrc,
                  avatarName: message.avatarName,
                  attachments: message.attachments,
                  checkpointId: message.checkpointId,
                  restoreLabel: message.restoreLabel,
                  selection: message.selection,
                }}
                showAvatar={showAvatars}
                onRestore={onRestoreCheckpoint}
              />
            )
          }

          if (message.role === "orchestrator" || message.role === "assistant" || message.role === "question" || (!message.role && message.type === "ai")) {
            // Extract sub-agents from the message
            const subAgents = message.subAgents || []

            // Which tool calls a message shows is decided before it reaches
            // this component (waypoint-ui-streaming's conversation view): the
            // question card's own call and specialist hand-offs are not here.
            const allToolCalls = message.toolCalls || []

            // Split into reasoning tools (shown collapsed) and direct tools (shown normally)
            const reasoningCalls = allToolCalls.filter((tc) => tc.visibility === "reasoning")
            const directToolCalls = allToolCalls.filter((tc) => tc.visibility !== "reasoning")

            const hasReasoning = reasoningCalls.length > 0 || subAgents.length > 0 || directToolCalls.length > 0 || (message.isLoading && contentStr.trim() !== "");
            const reasoningText = (hasReasoning && (!message.blocks || message.blocks.length === 0)) ? contentStr : undefined;
            const displayContentStr = hasReasoning ? "" : contentStr;
            const hasDisplayContent = displayContentStr.trim() !== "" || Boolean(message.question);

            if (!hasDisplayContent && !message.question && directToolCalls.length === 0 && reasoningCalls.length === 0 && subAgents.length === 0 && !message.isLoading && (!message.blocks || message.blocks.length === 0)) {
              return null;
            }

            const isStreaming = message.isLoading || reasoningCalls.some((tc) => tc.status === "pending") || subAgents.some(sa => sa.status === "active") || directToolCalls.some(tc => tc.status === "pending")

            return wrap(
              <>
                <OrchestratorMessage
                  message={{
                    id: message.id,
                    content: displayContentStr,
                    avatarSrc: message.avatarSrc,
                    avatarName: message.avatarName,
                    isLoading: message.isLoading && !hasReasoning,
                    timestamp: message.timestamp,
                    question: message.question,
                  }}
                  showAvatar={showAvatars && hasDisplayContent}
                  // Only on a settled reply with something to read: a save
                  // offered beside a streaming or empty message would anchor a
                  // snapshot to a turn that has not produced anything yet.
                  onSave={
                    index === lastReplyIndex && hasDisplayContent && !isStreaming
                      ? onSaveWorkspace
                      : undefined
                  }
                  isSaved={index === lastReplyIndex && isCurrentVersionSaved}
                  isSaving={index === lastReplyIndex && isSavingWorkspace}
                >
                  {/* Render reasoning-section for hidden tool results and subagents */}
                  {hasReasoning && (
                    <ReasoningDisplay 
                      content={reasoningText} 
                      items={message.blocks && message.blocks.length > 0 ? [] : reasoningCalls} 
                      isStreaming={isStreaming} 
                      onToolAction={onToolAction}
                      defaultOpen={isStreaming || index === groupedMessages.length - 1}
                      startedAt={timeOf(message.timestamp)}
                      endedAt={isStreaming ? undefined : timeOf(groupedMessages[index + 1]?.timestamp)}
                    >
                      {message.blocks && message.blocks.length > 0 ? (
                        message.blocks.map((block, i) => {
                          if (block.type === 'text') {
                            return block.text && block.text.trim() ? (
                              <div key={`text-${i}`} className="mb-4 min-w-0 wrap-anywhere text-muted-foreground whitespace-pre-wrap">
                                {block.text}
                              </div>
                            ) : null;
                          } else if (block.type === 'toolCall' && block.toolCall && block.toolCall.name !== 'ask_user' && block.toolCall.name !== 'ask_question') {
                            return <ToolCallDisplay key={block.id} toolCall={block.toolCall} onToolAction={onToolAction} />;
                          } else if (block.type === 'subAgent' && block.subAgent) {
                            const subAgent = block.subAgent;
                            return (
                              <SpecialistMessage
                                key={subAgent.id}
                                message={{
                                  id: subAgent.id,
                                  name: subAgent.subAgentName,
                                  description: undefined,
                                  input: subAgent.input,
                                  content: typeof subAgent.output === 'string' ? subAgent.output : (subAgent.output ? JSON.stringify(subAgent.output) : ''),
                                  status: subAgent.status,
                                  toolCalls: [],
                                  subAgents: toNestedSubAgents(subAgent.subAgents),
                                }}
                                isNested={true}
                              />
                            );
                          }
                          return null;
                        })
                      ) : (
                        <>
                          {/* Render direct tool calls fallback */}
                          {directToolCalls.map((tc) => (
                            <ToolCallDisplay key={tc.id} toolCall={tc} onToolAction={onToolAction} />
                          ))}

                          {/* Render specialist sub-agents fallback */}
                          {subAgents.map((subAgent) => (
                            <SpecialistMessage
                              key={subAgent.id}
                              message={{
                                id: subAgent.id,
                                name: subAgent.subAgentName,
                                description: undefined,
                                input: subAgent.input,
                                content: typeof subAgent.output === 'string' ? subAgent.output : (subAgent.output ? JSON.stringify(subAgent.output) : ''),
                                status: subAgent.status,
                                toolCalls: [],
                                subAgents: toNestedSubAgents(subAgent.subAgents),
                              }}
                              isNested={true}
                            />
                          ))}
                        </>
                      )}
                    </ReasoningDisplay>
                  )}
                </OrchestratorMessage>
                {onMessageFeedback && hasDisplayContent && !isStreaming && (
                  <MessageFeedbackBar messageId={message.id} onFeedback={onMessageFeedback} />
                )}
              </>
            )
          }

          // Default to specialist message for any other AI messages
          return wrap(
            <SpecialistMessage
              message={{
                id: message.id,
                name: message.avatarName || "Agent",
                content: contentStr,
                toolCalls: message.toolCalls?.filter((tc) => tc.name !== "task"),
                status: "completed",
              }}
              isNested={false}
            />
          )
        }),
      [groupedMessages, showAvatars, onToolAction, onRestoreCheckpoint, onMessageFeedback, onSaveWorkspace, isCurrentVersionSaved, isSavingWorkspace, lastReplyIndex, renderSystemMessage, renderUserMessage, firstUnreadMessageId]
    )

    // Switch resize from instant -> smooth only after deterministic initial
    // positioning completes (no timing-based workaround). Unread sessions start
    // with `initial={false}` so StickToBottom never jumps over unread messages.
    const [initialPositioned, setInitialPositioned] = React.useState(false);
    const handleInitialPositioned = React.useCallback(() => {
      setInitialPositioned(true);
    }, []);
    const hasUnreadAnchor = Boolean(firstUnreadMessageId);
    const initialBehavior =
      hasUnreadAnchor || Boolean(effectiveUnreadError) || !historyLoaded
        ? false
        : "instant";
    const resizeBehavior =
      initialPositioned && !hasUnreadAnchor && !effectiveUnreadError
        ? "smooth"
        : "instant";

    return (
      <Conversation
        initial={conversationProps.initial ?? initialBehavior}
        resize={conversationProps.resize ?? resizeBehavior}
        {...conversationProps}
      >
        <ConversationScrollAnchor
          historyLoaded={historyLoaded}
          firstUnreadMessageId={firstUnreadMessageId}
          unreadAnchorError={effectiveUnreadError}
          messageCount={messages.length}
          onReadProgress={onReadProgress}
          onUnreadAnchorError={handleAnchorDomError}
          onInitialPositioned={handleInitialPositioned}
        />
        <ConversationContent>
          {effectiveUnreadError && (
            <div
              role="alert"
              data-testid="unread-anchor-error"
              className="mb-3 rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {effectiveUnreadError}
            </div>
          )}
          {onLoadOlder && (
            <ConversationOlderMessages
              hasOlder={hasOlder}
              loading={loadingOlder}
              onLoadOlder={onLoadOlder}
              messageCount={messages.length}
            />
          )}
          {isEmpty ? (
            <ConversationEmptyState
              title={emptyStateTitle}
              description={emptyStateDescription}
              icon={emptyState?.icon}
            />
          ) : (
            renderedMessages
          )}
        </ConversationContent>
        <ConversationScrollButton unreadCount={unreadCount} />
      </Conversation>
    )
  }
)

AIConversation.displayName = "AIConversation"

/** Thumbs up or down on one agent reply; a thumbs-down can say what went wrong. */
function MessageFeedbackBar({
  messageId,
  onFeedback,
}: {
  messageId: string
  onFeedback: (messageId: string, rating: "positive" | "negative", details?: string) => void | Promise<void>
}) {
  const [given, setGiven] = React.useState<"positive" | "negative" | null>(null)
  const [asking, setAsking] = React.useState(false)
  const [details, setDetails] = React.useState("")
  const send = async (rating: "positive" | "negative", text?: string) => {
    await onFeedback(messageId, rating, text)
    setGiven(rating)
    setAsking(false)
  }
  return (
    <div className="ml-10 mt-1 flex flex-wrap items-center gap-1 text-xs text-muted-foreground" data-testid="message-feedback">
      <button
        type="button"
        aria-label="Good reply"
        aria-pressed={given === "positive"}
        className={`rounded px-1.5 py-0.5 hover:bg-muted ${given === "positive" ? "text-emerald-600" : ""}`}
        onClick={() => void send("positive")}
      >
        👍
      </button>
      <button
        type="button"
        aria-label="Bad reply"
        aria-pressed={given === "negative"}
        className={`rounded px-1.5 py-0.5 hover:bg-muted ${given === "negative" ? "text-red-600" : ""}`}
        onClick={() => setAsking(true)}
      >
        👎
      </button>
      {asking && (
        <span className="flex items-center gap-1">
          <input
            className="h-6 w-64 rounded border border-input bg-background px-1.5"
            placeholder="What went wrong? (optional)"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void send("negative", details)
            }}
          />
          <button type="button" className="rounded px-1.5 py-0.5 hover:bg-muted" onClick={() => void send("negative", details)}>
            Send
          </button>
        </span>
      )}
      {given && !asking && <span>Thanks — feedback recorded</span>}
    </div>
  )
}
