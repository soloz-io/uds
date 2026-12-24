"use client";

import * as React from "react";
import { AIConversation } from "@/components/blocks/AIConversation";
import { FileChangeQueue } from "@/components/blocks/FileChangeQueue";
import { PromptTaskQueue } from "@/components/blocks/PromptTaskQueue";
import type {
  PromptInputContextProps,
  AttachmentAction,
} from "@/components/composites/PromptInput";
import { TaskQueue, type TaskItem } from "@/components/composites/TaskQueue";
import { ApprovalCard } from "@/components/composites/ApprovalCard";
import { cn } from "@/lib/utils";
import type { ToolCall } from "@/components/composites/ToolCallDisplay";
import type { SubAgent } from "@/components/composites/AgentIndicator";
import type { FileChangeData } from "@/components/composites/FileQueue";
import type { PromptInputMessage } from "@/components/ai-elements/prompt-input";
import type { ActionRequest, ReviewConfig, ToolUIState, ToolApproval, QuestionOption, StoreCapture } from "@/components/composites/ApprovalCard";
import type { FormEvent } from "react";
import type { UserMessageAttachment, UserMessageSelection } from "@/components/composites/UserMessage";
import type { OrchestratorQuestionData } from "@/components/composites/OrchestratorMessage";
import { SessionHeader } from "@/components/composites/SessionHeader";
import { SideSheet } from "@/components/composites/SideSheet";
import type { ChatSessionInfo } from "@/components/composites/SessionHeader";
import { exportMessagesToMarkdownFile, type ExportableMessage } from "@/utils/markdown-formatter";
import type { FileDownloadResult } from "@/components/composites/FileTreeExplorer";

/**
 * RefinementPanel Feature
 *
 * A two-state feature component for AI-powered code refinement workflows.
 * Enables users to submit refinement requests and review multi-agent generated changes.
 *
 * States:
 * - input: Clean interface for submitting refinement requests
 * - multi-agent-review: Complex interface showing agent conversations and file changes
 */

/**
 * Message data structure for conversation display
 */
export interface RefinementMessage {
  id: string;
  type: "human" | "ai";
  role: "user" | "orchestrator" | "specialist" | "system" | "question";
  content: string;
  avatarSrc?: string;
  avatarName?: string;
  toolCalls?: ToolCall[];
  subAgents?: SubAgent[];
  isLoading?: boolean;
  checkpointId?: string;
  restoreLabel?: string;
  attachments?: UserMessageAttachment[];
  timestamp?: string;
  question?: OrchestratorQuestionData;
  selection?: UserMessageSelection;
}

/**
 * ChatPanel component props
 */
/** A session's goal, as the chat panel's goal sheet shows it: a title and labelled details. */
export interface ChatPanelGoal {
  title: string;
  details: Array<{ label: string; value: string }>;
}

export interface ChatPanelProps {
  /**
   * Conversation messages to display
   */
  messages: RefinementMessage[];
  /**
   * File changes to review
   */
  fileChanges?: FileChangeData[];
  /**
   * Submit handler for user input
   */
  onSubmit?: (
    message: PromptInputMessage,
    event: FormEvent<HTMLFormElement>
  ) => void;
  /**
   * Handler to approve file changes
   */
  onApprove?: () => void;
  /**
   * Hide the approve and reject controls of the file-change review. The changes
   * still show; approving happens elsewhere (e.g. an approval request).
   */
  hideFileChangeActions?: boolean;
  /**
   * Handler to reject file changes
   */
  onReject?: () => void;
  /**
   * Active HITL approval request (from tool execution or ask_user)
   */
  approvalRequest?: ActionRequest;
  /**
   * Review config for allowed decisions
   */
  reviewConfig?: ReviewConfig;
  /**
   * Handler to approve HITL approval request
   */
  onApprovalApprove?: () => void;
  /**
   * Handler to reject HITL approval request
   */
  onApprovalReject?: (reason: string) => void;
  /**
   * Handler to edit HITL approval request arguments
   */
  onApprovalEdit?: (editedArgs: Record<string, unknown>) => void;
  /**
   * Processing state for HITL approval request
   */
  isApprovalProcessing?: boolean;
  /**
   * Loading state for user input submission
   */
  loading?: boolean;
  /**
   * Handler to cancel / stop active agent execution
   */
  onStop?: () => void;
  /**
   * Placeholder text for prompt input
   */
  placeholder?: string;
  /**
   * Controlled draft prompt value (e.g. set programmatically to inject a
   * screenshot markdown image). When provided with onPromptValueChange the
   * PromptInput becomes fully controlled.
   */
  promptValue?: string;
  /**
   * Controlled draft prompt change handler.
   */
  onPromptValueChange?: (value: string) => void;
  /**
   * Custom className for container
   */
  className?: string;
  /**
   * Callback when a tool action is clicked in ToolCallDisplay
   */
  onToolAction?: (toolCall: ToolCall, action: string) => void;
  /**
   * List of chat sessions for session switching
   */
  sessions?: ChatSessionInfo[];
  /**
   * Currently active session ID
   */
  activeSessionId?: string | null;
  /**
   * Handler to start a new session
   */
  onNewSession?: () => void;
  /**
   * Handler to close the active session
   */
  onCloseSession?: (id: string) => void;
  /**
   * Handler to switch sessions
   */
  onSelectSession?: (id: string) => void;
  /**
   * Handler to download the session chat history
   */
  onDownloadSession?: () => Promise<FileDownloadResult | undefined>;
  /**
   * Custom renderer for system messages.
   * Receives the raw content string and returns a ReactNode.
   */
  renderSystemMessage?: (content: string) => React.ReactNode;
  /** Shows a user message as a user-origin notice; undefined keeps the chat bubble. */
  renderUserMessage?: (content: string) => React.ReactNode | undefined;
  /** Older messages exist above the first one shown (only the latest page is loaded). */
  hasOlderMessages?: boolean;
  /** A page of older messages is being loaded. */
  loadingOlderMessages?: boolean;
  /** Load the page before the first message shown; called when the top scrolls into view. */
  onLoadOlderMessages?: () => void;
  /** Whether the active session's history has finished loading. */
  historyLoaded?: boolean;
  /** Stable id of the first unread message to anchor on when opening a session. */
  firstUnreadMessageId?: string | null;
  /** Number of unread messages below the viewport for the scroll-to-bottom control. */
  unreadCount?: number;
  /** Explicit error when unread anchor or read-cursor state cannot be resolved. */
  unreadAnchorError?: string | null;
  /** Called with the last message id actually visible in the viewport as the user reads. */
  onReadProgress?: (lastVisibleMessageId: string) => void;
  /** Called when an expected unread anchor element cannot be resolved in the DOM. */
  onUnreadAnchorError?: (error: Error) => void;
  /**
   * Callback fired when user restores a conversation checkpoint
   */
  onRestoreCheckpoint?: (messageId: string, checkpointId: string) => void;
  /** Thumbs on a settled agent reply (passed to AIConversation). */
  onMessageFeedback?: (messageId: string, rating: "positive" | "negative", details?: string) => void | Promise<void>;
  /** Save the workspace from an orchestrator reply — paired with onRestoreCheckpoint. */
  onSaveWorkspace?: () => void;
  /** True when the current version is already kept. */
  isCurrentVersionSaved?: boolean;
  /** A save is in flight — the control says so and refuses a second one. */
  isSavingWorkspace?: boolean;
  /** Context window usage configuration for the prompt input */
  context?: PromptInputContextProps;
  /**
   * Background tasks or jobs currently running or queued
   */
  tasks?: TaskItem[];
  /**
   * Handler when a task is stopped
   */
  onTaskStop?: (taskId: string) => void;
  /**
   * Handler when a queued task is cancelled
   */
  onTaskCancel?: (taskId: string) => void;
  /**
   * Handler when a failed task is retried
   */
  onTaskRetry?: (taskId: string) => void;
  /**
   * Handler to stop all tasks
   */
  onTaskStopAll?: () => void;
  /**
   * Handler when a task item is clicked (e.g. to inspect terminal output or logs)
   */
  onTaskClick?: (task: TaskItem) => void;
  /**
   * Handler when the task queue itself is clicked (e.g. for in-app navigation to another page)
   */
  onTaskQueueClick?: () => void;
  /**
   * Whether to enable the attachment button in prompt
   * @default true
   */
  enableAttachments?: boolean;
  /**
   * Optional custom/grouped attachment actions (e.g. OneDrive, Google Drive, Figma, Local files)
   */
  attachmentActions?: AttachmentAction[];
  /**
   * Whether to enable the voice-note microphone button in prompt
   * @default true
   */
  enableSpeech?: boolean;
  /**
   * Whether to display the session header at the top of the chat panel.
   * @default true
   */
  showHeader?: boolean;
  /**
   * Title override for the session header
   */
  sessionTitle?: string;
  /**
   * What sessions are called in the header and the history list: their own
   * title ("title", default) or the day they were created ("date", shown as
   * "21 Aug 2025" in the reader's time zone).
   * @default "title"
   */
  sessionTitleFormat?: 'title' | 'date';
  /**
   * IANA time zone for "date" session titles. Defaults to the reader's own.
   */
  sessionTimeZone?: string;
  /**
   * Whether to show action buttons in the session header
   * @default true
   */
  showSessionActions?: boolean;
  /**
   * Whether to show the new session (+) action in the session header
   * @default true
   */
  showNewSession?: boolean;
  /**
   * Whether to show the download session action in the session header
   * @default true
   */
  showDownloadSession?: boolean;
  /**
   * Handler to share the active session
   */
  /**
   * Stores audio a question's card records or picks (a capture question),
   * answering with its address. The app supplies it: it knows where its
   * attachments go.
   */
  storeCapture?: StoreCapture;
  onShare?: () => void;
  /**
   * Whether to show the share button in the session header
   * @default true
   */
  showShare?: boolean;
  /**
   * Handler to switch to editor/overview in mobile view
   */
  onOverview?: () => void;
  /**
   * Whether to show the overview button in the session header
   * @default true
   */
  showOverview?: boolean;
  /**
   * The session's goal, shown from the header's goal button in a sheet inside the panel.
   * Omitted: no goal button. `null`: the button shows, and the sheet says no goal is set yet.
   */
  goal?: ChatPanelGoal | null;
  /**
   * Presentation variant for ChatPanel:
   * - "default": standard full flex-1 panel (default)
   * - "sheet": elevated floating bottom-sheet panel with frosted backdrop blur overlay,
   *   rounded surface, shadow, grab handle, and dismiss backdrop click.
   * @default "default"
   */
  variant?: "default" | "sheet";
  /**
   * Callback fired when clicking the backdrop overlay or dismissing the sheet (when variant="sheet")
   */
  onClose?: () => void;
  /**
   * Whether the chat is in read-only mode (e.g. shared session replay)
   * @default false
   */
  readOnly?: boolean;
  /**
   * Whether to display the prompt input at the bottom of the panel
   * @default true
   */
  showPromptInput?: boolean;
  /**
   * Whether to display pending approval / question cards (and file-change review dialogs)
   * at the bottom of the panel. Defaults to `showPromptInput`.
   */
  showApprovalCard?: boolean;
  /**
   * Whether to display the task queue at the bottom of the panel when tasks are present.
   * Independent of `showPromptInput`.
   * @default true
   */
  showTaskQueue?: boolean;
  /**
   * Optional custom top slot (e.g. conversations/stories bar) rendered below the session header and above messages
   */
  topSlot?: React.ReactNode;
  /**
   * Optional custom bottom slot (e.g. share replay dock) rendered in place of or alongside the prompt input
   */
  bottomSlot?: React.ReactNode;
}

/**
 * ChatPanel component - chat workflow interface
 */
export const ChatPanel = React.memo<ChatPanelProps>(
  ({
    messages,
    fileChanges = [],
    hideFileChangeActions = false,
    onSubmit,
    onApprove,
    onReject,
    approvalRequest,
    reviewConfig,
    onApprovalApprove,
    onApprovalReject,
    onApprovalEdit,
    isApprovalProcessing = false,
    loading = false,
    onStop,
    placeholder,
    promptValue,
    onPromptValueChange,
    className,
    onToolAction,
    sessions,
    activeSessionId,
    onNewSession,
    onCloseSession,
    onSelectSession,
    onDownloadSession,
    renderSystemMessage,
    renderUserMessage,
    hasOlderMessages,
    loadingOlderMessages,
    onLoadOlderMessages,
    historyLoaded,
    firstUnreadMessageId,
    unreadCount,
    unreadAnchorError,
    onReadProgress,
    onUnreadAnchorError,
    onRestoreCheckpoint,
    onMessageFeedback,
    onSaveWorkspace,
    isCurrentVersionSaved,
    isSavingWorkspace,
    context,
    tasks = [],
    onTaskStop,
    onTaskCancel,
    onTaskRetry,
    onTaskStopAll,
    onTaskClick,
    onTaskQueueClick,
    enableAttachments = true,
    attachmentActions,
    enableSpeech = true,
    showHeader = true,
    sessionTitle,
    sessionTitleFormat = 'title',
    sessionTimeZone,
    showSessionActions = true,
    showNewSession = true,
    showDownloadSession = true,
    onShare,
    showShare = true,
    storeCapture,
    onOverview,
    goal,
    showOverview = true,
    variant = "default",
    onClose,
    readOnly = false,
    showPromptInput = true,
    showApprovalCard,
    showTaskQueue = true,
    topSlot,
    bottomSlot,
  }) => {
    const effectivePlaceholder =
      placeholder ??
      (readOnly ? "This conversation is a view-only replay" : "Ask a question or describe a task...");
    // File change queue state
    const [fileChangeState, setFileChangeState] = React.useState<
      "approval-requested" | "approval-responded"
    >("approval-requested");
    const [approval, setApproval] = React.useState<
      { approved?: boolean }
    >({});

    // HITL approval card state
    // The goal sheet, opened from the header's goal button, inside the panel.
    const [goalOpen, setGoalOpen] = React.useState(false);
    const [approvalCardState, setApprovalCardState] = React.useState<ToolUIState>("approval-requested");
    const [approvalCardApproval, setApprovalCardApproval] = React.useState<ToolApproval>({});

    // Handle approve action for file changes
    const handleApprove = React.useCallback(() => {
      setFileChangeState("approval-responded");
      setApproval({ approved: true });
      onApprove?.();
    }, [onApprove]);

    // Handle reject action for file changes
    const handleReject = React.useCallback(() => {
      setFileChangeState("approval-responded");
      setApproval({ approved: false });
      onReject?.();
    }, [onReject]);

    // Pending ask_user question extracted from approvalRequest args
    const pendingAskUser = React.useMemo(() => {
      const isQuestion = approvalRequest?.name === "ask_user" || approvalRequest?.name === "ask_question";
      if (isQuestion && (approvalRequest.args.question || approvalRequest.args.questions)) {
        const question = (approvalRequest.args.question as string) ||
          (Array.isArray(approvalRequest.args.questions) ? approvalRequest.args.questions[0]?.question : '');
        return {
          question: question as string,
          options: (approvalRequest.args.options || (Array.isArray(approvalRequest.args.questions) ? approvalRequest.args.questions[0]?.options : undefined)) as (string | QuestionOption)[] | undefined,
        };
      }
      return null;
    }, [approvalRequest]);

    // Active approval request derived from props or pending ask_user
    const activeApprovalRequest = React.useMemo<ActionRequest | undefined>(() => {
      if (approvalRequest) return approvalRequest;
      if (pendingAskUser) {
        return {
          name: "ask_user",
          args: {
            question: pendingAskUser.question,
            options: pendingAskUser.options,
          },
          description: pendingAskUser.question,
        };
      }
      return undefined;
    }, [approvalRequest, pendingAskUser]);

    // Handle approve for HITL approval request
    const handleApprovalApprove = React.useCallback(() => {
      const isQuestion = activeApprovalRequest?.name === "ask_user" || activeApprovalRequest?.name === "ask_question";
      if (isQuestion) {
        const dummyEvent = { preventDefault: () => { } } as React.FormEvent<HTMLFormElement>;
        onSubmit?.({ text: "Approved", files: [] }, dummyEvent);
      } else {
        onApprovalApprove?.();
      }
    }, [onApprovalApprove, activeApprovalRequest, onSubmit]);

    // Handle reject for HITL approval request
    const handleApprovalReject = React.useCallback((reason: string) => {
      const isQuestion = activeApprovalRequest?.name === "ask_user" || activeApprovalRequest?.name === "ask_question";
      if (isQuestion) {
        const dummyEvent = { preventDefault: () => { } } as React.FormEvent<HTMLFormElement>;
        onSubmit?.({ text: "Skipped", files: [] }, dummyEvent);
      } else {
        onApprovalReject?.(reason);
      }
    }, [onApprovalReject, activeApprovalRequest, onSubmit]);

    // Handle edit for HITL approval request
    const handleApprovalEdit = React.useCallback((editedArgs: Record<string, unknown>) => {
      const isQuestion = activeApprovalRequest?.name === "ask_user" || activeApprovalRequest?.name === "ask_question";
      if (isQuestion && editedArgs.answers) {
        const rawAnswers = Array.isArray(editedArgs.answers)
          ? editedArgs.answers
          : [editedArgs.answers];
        const validAnswers = rawAnswers
          .map((a) => (Array.isArray(a) ? a.join(', ') : typeof a === 'string' ? a.trim() : ''))
          .filter((a) => a.length > 0);
        const text = validAnswers.length > 0 ? validAnswers.join(', ') : 'Skipped';
        const dummyEvent = { preventDefault: () => { } } as React.FormEvent<HTMLFormElement>;
        onSubmit?.({ text, files: [] }, dummyEvent);
      } else {
        onApprovalEdit?.(editedArgs);
      }
    }, [onApprovalEdit, activeApprovalRequest, onSubmit]);

    // Reset file change state when fileChanges are cleared
    React.useEffect(() => {
      if (fileChanges.length === 0) {
        setFileChangeState("approval-requested");
        setApproval({});
      }
    }, [fileChanges.length]);

    // Reset approval card state when activeApprovalRequest is cleared
    React.useEffect(() => {
      if (!activeApprovalRequest) {
        setApprovalCardState("approval-requested");
        setApprovalCardApproval({});
      }
    }, [activeApprovalRequest]);

    // Construct dialog content that replaces the prompt input when active
    let dialog: React.ReactNode = null;

    if (activeApprovalRequest) {
      dialog = (
        <div className="w-full flex-shrink-0">
          <ApprovalCard
            actionRequest={activeApprovalRequest}
            reviewConfig={reviewConfig}
            onApprove={handleApprovalApprove}
            onReject={handleApprovalReject}
            onEdit={handleApprovalEdit}
            isProcessing={isApprovalProcessing}
            storeCapture={storeCapture}
            state={approvalCardState}
            approval={approvalCardApproval}
          />
        </div>
      );
    } else if (fileChanges.length > 0) {
      dialog = (
        <div className="w-full flex-shrink-0">
          <div className="max-h-[40vh] overflow-y-auto bg-card rounded-2xl border shadow-sm overflow-hidden p-2">
            <FileChangeQueue
              changes={fileChanges}
              title="Review and approve these file changes"
              state={fileChangeState}
              approval={approval}
              onApprove={hideFileChangeActions ? undefined : handleApprove}
              onReject={hideFileChangeActions ? undefined : handleReject}
            />
          </div>
        </div>
      );
    }

    const isAgentRunning = React.useMemo(() => {
      if (loading) return true;
      return messages.some(
        (m) =>
          m.subAgents?.some((sa) => sa.status === "active" || sa.status === "pending" || sa.status === "running" || sa.status === "in_progress") ||
          m.toolCalls?.some((tc) => tc.status === "pending" || tc.status === "running" || tc.status === "in_progress" || tc.status === "active")
      );
    }, [loading, messages]);

    const effectiveShowApprovalCard = showApprovalCard ?? showPromptInput;
    const activeDialog = effectiveShowApprovalCard ? dialog : null;
    const visibleTasks = showTaskQueue && !activeDialog ? tasks : [];

    const chatContent = (
      <div className={cn("relative flex h-full flex-col", variant !== "sheet" && className)}>
        {/* Chat Session Header */}
        {showHeader && (
          <SessionHeader
            title={sessionTitle}
            titleFormat={sessionTitleFormat}
            timeZone={sessionTimeZone}
            showActions={showSessionActions}
            showNewSession={showNewSession}
            showDownloadSession={showDownloadSession}
            onShare={onShare}
            showShare={showShare}
            onOverview={onOverview}
            showOverview={showOverview}
            onGoal={goal !== undefined ? () => setGoalOpen((open) => !open) : undefined}
            hasGoal={Boolean(goal)}
            sessions={sessions}
            activeSessionId={activeSessionId}
            onNewSession={onNewSession}
            onCloseSession={onCloseSession}
            onSelectSession={onSelectSession}
            onDownloadSession={onDownloadSession || (async () => exportMessagesToMarkdownFile(messages as ExportableMessage[]))}
          />
        )}

        {topSlot}

        {goal !== undefined && (
          <SideSheet
            inline
            side="bottom"
            open={goalOpen}
            onOpenChange={setGoalOpen}
            icon="target"
            title={goal ? goal.title : "No goal yet"}
            description={goal ? undefined : "No goal has been agreed for this session yet."}
            showCloseButton
          >
            {goal && (
              <dl className="grid gap-3 text-sm" data-testid="chat-goal-details">
                {goal.details.map((d) => (
                  <div key={d.label} className="grid gap-0.5">
                    <dt className="text-xs font-medium text-muted-foreground">{d.label}</dt>
                    <dd className="whitespace-pre-wrap">{d.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </SideSheet>
        )}

        <AIConversation
          key={activeSessionId}
          sessionId={activeSessionId}
          messages={messages}
          showAvatars={true}
          onToolAction={onToolAction}
          renderSystemMessage={renderSystemMessage}
          renderUserMessage={renderUserMessage}
          hasOlder={hasOlderMessages}
          loadingOlder={loadingOlderMessages}
          onLoadOlder={onLoadOlderMessages}
          historyLoaded={historyLoaded}
          firstUnreadMessageId={firstUnreadMessageId}
          unreadCount={unreadCount}
          unreadAnchorError={unreadAnchorError}
          onReadProgress={onReadProgress}
          onUnreadAnchorError={onUnreadAnchorError}
          onRestoreCheckpoint={onRestoreCheckpoint}
          onMessageFeedback={onMessageFeedback}
          onSaveWorkspace={onSaveWorkspace}
          isCurrentVersionSaved={isCurrentVersionSaved}
          isSavingWorkspace={isSavingWorkspace}
          className="flex-1 min-h-0"
        />
        {(bottomSlot || showPromptInput || activeDialog || visibleTasks.length > 0) && (
          <div className="sticky bottom-0 z-10 p-4 bg-gradient-to-t from-background via-background to-transparent pt-6 flex flex-col">
            {bottomSlot ? (
              bottomSlot
            ) : showPromptInput ? (
              <PromptTaskQueue
                dialog={activeDialog}
                placeholder={effectivePlaceholder}
                value={promptValue}
                onChange={onPromptValueChange}
                onSubmit={onSubmit || (() => {})}
                loading={isAgentRunning}
                disabled={readOnly}
                onStop={onStop}
                context={context}
                enableSpeech={readOnly ? false : enableSpeech}
                enableAttachments={readOnly ? false : enableAttachments}
                attachmentActions={readOnly ? undefined : attachmentActions}
                tasks={visibleTasks}
                onTaskStop={onTaskStop}
                onTaskCancel={onTaskCancel}
                onTaskRetry={onTaskRetry}
                onTaskStopAll={onTaskStopAll}
                onTaskClick={onTaskClick}
                onTaskQueueClick={onTaskQueueClick}
              />
            ) : (
              <>
                {activeDialog}
                {visibleTasks.length > 0 && (
                  <TaskQueue
                    tasks={visibleTasks}
                    onStop={onTaskStop}
                    onCancel={onTaskCancel}
                    onRetry={onTaskRetry}
                    onStopAll={onTaskStopAll}
                    onTaskClick={onTaskClick}
                    onQueueClick={onTaskQueueClick}
                    variant="docked"
                  />
                )}
              </>
            )}
          </div>
        )}
      </div>
    );

    if (variant === "sheet") {
      return (
        <div
          className="absolute inset-0 z-50 flex flex-col justify-end backdrop-blur-md bg-black/60"
          data-testid="story-chat-head-overlay"
        >
          <div
            className="absolute inset-0 cursor-pointer"
            onClick={onClose}
            data-testid="story-chat-head-backdrop"
            aria-label="Close sheet"
          />
          <div
            className={cn(
              "relative z-10 flex flex-col bg-card rounded-2xl border border-border shadow-2xl h-[85%] mx-4 mb-4 overflow-hidden",
              className
            )}
            data-testid="story-chat-head-popup"
          >
            <div
              className="w-9 h-1 rounded-full bg-muted-foreground/30 mx-auto mt-2.5 mb-1 shrink-0"
              data-testid="story-sheet-handle"
              aria-hidden="true"
            />
            <div className="flex-1 flex flex-col min-h-0">
              {chatContent}
            </div>
          </div>
        </div>
      );
    }

    return chatContent;
  }
);

ChatPanel.displayName = "ChatPanel";
