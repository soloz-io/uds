/**
 * Blocks
 *
 * Central export point for all block components.
 * Blocks are composite components that extend AI elements with enhanced functionality.
 */

// Response Composite
export { Response } from './response'

// ToolCallDisplay Block
export { ToolCallDisplay } from './ToolCallDisplay'
export type { ToolCallDisplayProps, ToolCall } from './ToolCallDisplay'

// ReasoningDisplay Block
export { ReasoningDisplay } from './ReasoningDisplay'
export type { ReasoningDisplayProps } from './ReasoningDisplay'

// AgentIndicator Block
export { AgentIndicator } from './AgentIndicator'
export type { AgentIndicatorProps, SubAgent } from './AgentIndicator'

// UserMessage Block
export { UserMessage } from './UserMessage'
export type { UserMessageProps, UserMessageData, UserMessageSelection } from './UserMessage'

// AgentAnnotation Composite (canvas node type)
export { AgentAnnotation } from './AgentAnnotation'
export type { AgentAnnotationNodeData, AgentAnnotationStatus } from './AgentAnnotation'

// SpecialistMessage Block
export { SpecialistMessage } from './SpecialistMessage'
export type { SpecialistMessageProps, SpecialistMessageData } from './SpecialistMessage'

// OrchestratorMessage Block
export { OrchestratorMessage } from './OrchestratorMessage'
export type { OrchestratorMessageProps, OrchestratorMessageData, OrchestratorQuestionData, OrchestratorQuestionOption } from './OrchestratorMessage'

// SystemMessage Block
export { SystemMessage } from './SystemMessage'
export type { SystemMessageProps, SystemMessageData } from './SystemMessage'


// FileQueue Block
export { FileQueue, FileStatusBadge } from './FileQueue'
export type { FileQueueProps, FileChangeData, FileStatusBadgeProps, FileStatus } from './FileQueue'

// TaskQueue Composite
export { TaskQueue } from './TaskQueue'
export type { TaskQueueProps, TaskItem, TaskStatus } from './TaskQueue'

// FilePreviewDialog Composite
export { FilePreviewDialog } from './FilePreviewDialog'
export type { FilePreviewDialogProps } from './FilePreviewDialog'

// Confirmation Block
export { Confirmation } from './Confirmation'
export type { ConfirmationProps } from './Confirmation'

// ApprovalCard Composite
export { ApprovalCard } from './ApprovalCard'
export type { ApprovalCardProps, ActionRequest, ReviewConfig, QuestionOption, QuestionLayout, MediaOption, OptionMedia, MediaKind, MediaAspect } from './ApprovalCard'
export { MediaOptionCarousel, CaptureAnswer } from './ApprovalCard'
export type { QuestionCapture, StoreCapture } from './ApprovalCard'

// CommentBox Block
export { CommentBox } from './CommentBox'
export type { CommentBoxProps } from '@/types/ai-editor'

// DocumentEditor Block
export { DocumentEditor } from './DocumentEditor'
export type { DocumentEditorProps } from '@/types/ai-editor'

// ModeToggle Composite
export { ModeToggle } from './ModeToggle'
export type { ModeToggleProps } from './ModeToggle'

// DocumentTabBar Composite
export { DocumentTabBar } from './DocumentTabBar'
export type { DocumentTabBarProps, DocumentFile } from './DocumentTabBar'

// DefaultSwitcher Composite
export { DefaultSwitcher } from './DefaultSwitcher'
export type { DefaultSwitcherProps, DefaultSwitcherItem } from './DefaultSwitcher'

// TablePagination Composite
export { TablePagination } from './TablePagination'
export type { TablePaginationProps } from './TablePagination'

// TableToolbar Composite
export { TableToolbar } from './TableToolbar'
export type { TableToolbarProps } from './TableToolbar'

// StatsCard Composite
export { StatsCard } from './StatsCard'
export type { StatsCardProps } from './StatsCard'

// NavigationList Composite
export { NavigationList } from './NavigationList'
export type { NavigationListProps, NavigationItem } from './NavigationList'

// NavUser Composite
export { NavUser } from './NavUser'
export type { NavUserProps } from './NavUser'

// AppHeader Composite
export { AppHeader } from './AppHeader'
export type { AppHeaderProps, AppHeaderAgentToggleProps } from './AppHeader'

// InteractiveChart Composite
export { InteractiveChart } from './InteractiveChart'
export type { InteractiveChartProps } from './InteractiveChart'

// DataTable Composite
export { DataTable } from './DataTable'
export type { DataTableProps } from './DataTable'
export { EnhancedDataTable } from './DataTable'
export type { EnhancedDataTableProps, DashboardRow } from './DataTable'

// FormReports Composite
export { FormReportsDrawerForm, FormReportsTable } from './FormReports'
export type {
	FormReportsColumn,
	FormReportsDrawerFormProps,
	FormReportsEntity,
	FormReportsFieldDefinition,
	FormReportsFieldOption,
	FormReportsFieldType,
	FormReportsRowAction,
	FormReportsTableHandlers,
	FormReportsTableProps,
	FormReportsValue,
	FormReportsValues,
} from './FormReports'

// AdjustableLayout Composite
export * from './AdjustableLayout'

// PageContainer Composite
export * from './PageContainer'
export type { PageContainerProps } from './PageContainer'

// LoadingShimmer Composite
export { LoadingShimmer } from './LoadingShimmer'
export type { LoadingShimmerProps } from './LoadingShimmer'

// StateNode Composite
export { StateNode } from './StateNode'
export type { StateNodeData } from './StateNode'

// TransitionNode Composite
export {
  TransitionNode,
  resolveTransitionIcon,
  isAgentExecutingTransition,
} from './TransitionNode'
export type {
  TransitionNodeData,
  TransitionNodeConfig,
  TransitionActionStepMeta,
  TransitionActionPhases,
} from './TransitionNode'

// TriggerNode Composite
export { TriggerNode } from './TriggerNode'
export type { TriggerNodeData, TriggerSubtype } from './TriggerNode'

// SystemNode Composite (MAS System Boundary)
export { SystemNode } from './SystemNode'
export type { SystemNodeData } from './SystemNode'

// OrchestratorNode Composite (Agent Pack Orchestrator)
export { OrchestratorNode } from './OrchestratorNode'
export type { OrchestratorNodeData } from './OrchestratorNode'

// SpecialistNode Composite (Agent Pack Specialist)
export { SpecialistNode } from './SpecialistNode'
export type { SpecialistNodeData } from './SpecialistNode'

// SpatialContainerNode Composite
export { SpatialContainerNode } from './SpatialContainerNode'
export type { SpatialContainerNodeData, SpatialContainerColorTheme, SpatialContainerVariant } from './SpatialContainerNode'

// DevicePreviewNode Composite
export { DevicePreviewNode, DEVICE_PRESETS, DEFAULT_PRESET_ID, getPreset } from './DevicePreviewNode'
export type { DevicePreset, DevicePreviewNodeData, DevicePreviewNodeType, DeviceScreenshotRequest, DevicePreviewHotspot } from './DevicePreviewNode'

// DevicePreviewToolbar Composite
export { DevicePreviewToolbar } from './DevicePreviewToolbar'
export type { DevicePreviewToolbarProps, DevicePreviewRoute } from './DevicePreviewToolbar'

// WorkflowToolbar Composite
export { WorkflowToolbar, WorkflowToolbarActions } from './WorkflowToolbar'
export type { WorkflowToolbarProps, WorkflowToolbarActionsProps, WorkflowVersion, ToolbarAction } from './WorkflowToolbar'

// WorkflowRunObservabilityPanel Composite
export { WorkflowRunObservabilityPanel } from './WorkflowRunObservabilityPanel'
export type {
	WorkflowEventRecord,
	WorkflowRunAction,
	WorkflowRunObservabilityPanelProps,
	WorkflowRunStatus,
	WorkflowRunSummary,
	WorkflowSpanRecord,
	WorkflowStreamRecord,
} from './WorkflowRunObservabilityPanel'

// InboxList Composite
export { InboxList } from './InboxList'
export type { InboxListItem, InboxListProps } from './InboxList'

// ModeSwitcher Composite
export { ModeSwitcher } from './ModeSwitcher'
export type { Mode, ModeSwitcherProps } from './ModeSwitcher'

// EmptyState Composite
export { EmptyState } from './EmptyState'
export type { EmptyStateProps } from './EmptyState'

// ProjectSwitcher Composite
export { ProjectSwitcher } from './ProjectSwitcher'
export type { ProjectSwitcherProps, ProjectSwitcherItem, Project } from './ProjectSwitcher'

// DashboardChart Composite
export { DashboardChart } from './DashboardChart'
export type { DashboardChartProps } from './DashboardChart'

// DashboardHeader Composite
export { DashboardHeader } from './DashboardHeader'
export type { DashboardHeaderProps } from './DashboardHeader'

// LayoutProvider Composite
export { LayoutProvider } from './LayoutProvider'
export type { LayoutProviderProps } from './LayoutProvider'

// PromptInput Composite
export {
  PromptInput,
  PromptInputProvider,
  usePromptInputController,
  usePromptInputAttachments,
  useOptionalPromptInputController,
  Context,
  ContextTrigger,
  ContextContent,
  ContextContentHeader,
  ContextContentBody,
  ContextContentFooter,
  ContextInputUsage,
  ContextOutputUsage,
  ContextReasoningUsage,
  ContextCacheUsage,
  SpeechInput,
} from './PromptInput'
export type {
  PromptInputBlockProps,
  SpeechInputProps,
  PromptInputContextProps,
  PromptInputControllerProps,
  AttachmentsContext,
  TextInputContext,
  PromptInputProviderProps,
  ContextProps,
  ContextTriggerProps,
  ContextContentProps,
  ContextContentHeaderProps,
  ContextContentBodyProps,
  ContextContentFooterProps,
  ContextInputUsageProps,
  ContextOutputUsageProps,
  ContextReasoningUsageProps,
  ContextCacheUsageProps,
  AttachmentActionItem,
  AttachmentActionGroup,
  AttachmentAction,
} from './PromptInput'

// ChatToggleButton Composite
export { ChatToggleButton } from './ChatToggleButton'
export type { ChatToggleButtonProps } from './ChatToggleButton'

// ButtonSwitcher Composite
export { ButtonSwitcher } from './ButtonSwitcher'
export type { ButtonSwitcherProps, ButtonSwitcherItem } from './ButtonSwitcher'

// SessionHeader Composite
export { SessionHeader } from './SessionHeader'
export type { SessionHeaderProps, ChatSessionInfo } from './SessionHeader'

// AppBreadcrumb Composite
export { AppBreadcrumb } from './AppBreadcrumb'
export type { AppBreadcrumbProps, BreadcrumbItemData } from './AppBreadcrumb'

// IconButton Composite
export { IconButton } from './IconButton'
export type { IconButtonProps } from './IconButton'

// AuthCard Composite
export { AuthCard } from './AuthCard'
export type { AuthCardProps, AuthMode, SocialProvider } from './AuthCard'

// MediaPreview Composite
export { MediaPreview, isVideoFile, isAudioFile, isImageFile, isPdfFile, isMediaFile, mediaTypeFromUrl } from './MediaPreview'
export type { MediaPreviewProps, MediaFileLike } from './MediaPreview'

// MessageMedia Composite
export { MessageMedia, extractMessageMedia } from './MessageMedia'
export type { MessageMediaProps, MessageMediaLink, ExtractedMessageMedia } from './MessageMedia'

// WorkspaceEmptyState Composite
export { WorkspaceEmptyState, SandboxWakePane } from './WorkspaceEmptyState'
export type { WorkspaceEmptyStateProps, SandboxWakePaneProps, WorkspaceWakeStatus } from './WorkspaceEmptyState'

// AttentionList Composite
export { AttentionList } from './AttentionList'
export type { AttentionListProps, AttentionItem, AttentionAction, AttentionProgress } from './AttentionList'

// StageTrack Composite
export { StageTrack } from './StageTrack'
export type { StageTrackProps, StageTrackStage, StageStatus } from './StageTrack'

// StoriesBar Composite
export { StoriesBar } from './StoriesBar'
export type { StoriesBarProps, StoryItem } from './StoriesBar'

// AccountDialog Composite
export { AccountDialog, AccountButton } from './AccountDialog'
export type { AccountDialogProps, AccountButtonProps, AccountUser, AccountItem } from './AccountDialog'

// FileTreeExplorer Composite
export { FileTreeExplorer, FileTreeDrawer } from './FileTreeExplorer'
export type { FileTreeExplorerProps, FileTreeDrawerProps, FileTreeNode, FileDownloadResult } from './FileTreeExplorer'

// Generic Navigation & Layout Composites
export { SiteHeader } from './SiteHeader'
export type { SiteHeaderProps, NavItem, NavDropdownItem } from './SiteHeader'

export { AnnouncementBanner } from './AnnouncementBanner'
export type { AnnouncementBannerProps } from './AnnouncementBanner'

export { SolutionsLayout } from './SolutionsLayout'
export type { SolutionsLayoutProps, SolutionTab } from './SolutionsLayout'

export { FeatureCard } from './FeatureCard'
export type { FeatureCardProps, FeatureCardAction } from './FeatureCard'

// SideSheet Composite
export {
  SideSheet,
  SideSheetRoot,
  SideSheetTrigger,
  SideSheetClose,
  SideSheetContent,
  SideSheetHeader,
  SideSheetFooter,
  SideSheetTitle,
  SideSheetDescription,
} from './SideSheet'
export type { SideSheetProps } from './SideSheet'

// SceneReviewSheet Composite
export { SceneReviewSheet } from './SceneReviewSheet'
export type {
  SceneReviewSheetProps,
  SceneReviewComment,
  SceneCommentStatus,
  SceneCommentHistoryStep,
} from './SceneReviewSheet'

// OverviewSheet Composite
export { OverviewSheet, NarrationOverviewSheet } from './OverviewSheet'
export type {
  OverviewSheetProps,
  NarrationOverviewSheetProps,
  OverviewBadge,
  OverviewMetadataItem,
  NarrationData,
} from './OverviewSheet'

// ShareDialog Composite
export { ShareDialog } from './ShareDialog'
export type {
  ShareDialogProps,
  ShareItem,
  ExpiryDuration,
  ShareDialogInviteOption,
  ShareDialogGrantOption,
  ShareDialogInviteInput,
} from './ShareDialog'

// ConfirmDialog Composite
export { ConfirmDialog } from './ConfirmDialog'
export type { ConfirmDialogProps } from './ConfirmDialog'

// ShowcaseGallery Composite
export { ShowcaseGallery, ShowcaseCard } from './ShowcaseGallery'
export type {
  ShowcaseGalleryProps,
  ShowcaseCardProps,
  ShowcaseItem,
} from './ShowcaseGallery'

// ProcessSteps Composite
export { ProcessSteps } from './ProcessSteps'
export type { ProcessStepsProps, ProcessStepItem } from './ProcessSteps'

// CtaBanner Composite
export { CtaBanner } from './CtaBanner'
export type { CtaBannerProps, CtaBannerAction } from './CtaBanner'

// FaqSection Composite
export { FaqSection } from './FaqSection'
export type { FaqSectionProps, FaqItem } from './FaqSection'

// PlanPicker Composite
export { PlanPicker } from './PlanPicker'
export type { PlanPickerProps, PlanItem } from './PlanPicker'

// CreditsSummary Composite
export { CreditsSummary } from './CreditsSummary'
export type { CreditsSummaryProps, IncludedCredits, AddOnCredits } from './CreditsSummary'

// CreditsHistory Composite
export { CreditsHistory } from './CreditsHistory'
export type { CreditsHistoryProps, CreditHistoryItem } from './CreditsHistory'

// BillingPanel Composite
export { BillingPanel } from './BillingPanel'
export type { BillingPanelProps, BillingInvoice, PaymentMethodInfo } from './BillingPanel'

// OutcomeList Composite
export { OutcomeList } from './OutcomeList'
export type { OutcomeListProps, ComputerOutcome } from './OutcomeList'

// OrganisationMembers Composite
export { OrganisationMembers } from './OrganisationMembers'
export type {
  OrganisationMembersProps,
  OrganisationMember,
  OrganisationRole,
  MemberRoleOption,
  MemberGrantOption,
} from './OrganisationMembers'


// GroupNode Composite
export { GroupNode, groupItemSource, groupItemTarget } from './GroupNode'
export type { GroupNodeCard, GroupNodeChange, GroupNodeData, GroupNodeFlag, GroupNodeMark, GroupNodeRow, GroupNodeSection, GroupNodeTone } from './GroupNode'

// GraphStatusBanner Composite
export { GraphStatusBanner } from './GraphStatusBanner'
export type { GraphStatusBannerProps } from './GraphStatusBanner'

// CandidateReview Composite
export { CandidateReview } from './CandidateReview'
export type { CandidateReviewProps, CandidateStatus } from './CandidateReview'

// GitHubAppCard Composite
export { GitHubAppCard } from './GitHubAppCard'
export type { GitHubAppCardProps, GitHubAppConnectionState } from './GitHubAppCard'

// GitRepositoryCard Composite
export { GitRepositoryCard } from './GitRepositoryCard'
export type {
  GitRepositoryCardProps,
  GitOrganizationOption,
  GitRepositoryInfo,
} from './GitRepositoryCard'

// KamarkatBoxesCard Composite
export { KamarkatBoxesCard } from './KamarkatBoxesCard'
export type { KamarkatBoxesCardProps, KamarkatBoxItem } from './KamarkatBoxesCard'

// AnnotationQueueDialog Composite
export { AnnotationQueueDialog } from './AnnotationQueueDialog'
export type { AnnotationQueueDialogProps, AnnotationQueueOption, AnnotationQueueChoice, AnnotationQueueDatasetChoice } from './AnnotationQueueDialog'

// SeriesChart Composite
export { SeriesChart } from './SeriesChart'
export type { SeriesChartDatum, SeriesChartKind, SeriesChartProps, SeriesChartSeries } from './SeriesChart'

// HeatmapGrid Composite
export { HeatmapGrid } from './HeatmapGrid'
export type { HeatmapGridProps, HeatmapGridRow } from './HeatmapGrid'

// FunnelBars Composite
export { FunnelBars } from './FunnelBars'
export type { FunnelBarsProps, FunnelBarsStep } from './FunnelBars'

// DashboardSection Composite
export { DashboardSection } from './DashboardSection'
export type { DashboardSectionProps } from './DashboardSection'

// DashboardControl Composite
export { DashboardControl } from './DashboardControl'
export type { DashboardControlOption, DashboardControlProps } from './DashboardControl'
