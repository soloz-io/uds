// Root public runtime API: feature-layer and template-layer values only.
export * from './features';
export * from './templates';

// Root public type API: allow contracts from all layers.
export type * from './primitives';
export type { AppHeaderProps, TabItem } from './composites/AppHeader/interfaces';
export type * from './blocks';
export type * from './features';
export type * from './templates';

// Composites (value exports not covered by export type *)
export {
  ModeSwitcher,
  ApprovalCard,
  ProjectSwitcher,
  FormReportsDrawerForm,
  ChatToggleButton,
  SessionHeader,
  AppBreadcrumb,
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
  TaskQueue,
  SpeechInput,
  StoriesBar,
  AccountDialog,
  AccountButton,
  SiteHeader,
  AnnouncementBanner,
  SolutionsLayout,
  FeatureCard,
  ShowcaseGallery,
  ShowcaseCard,
  ProcessSteps,
  CtaBanner,
  FaqSection,
  SideSheet,
  SideSheetRoot,
  SideSheetTrigger,
  SideSheetClose,
  SideSheetContent,
  SideSheetHeader,
  SideSheetFooter,
  SideSheetTitle,
  SideSheetDescription,
  SceneReviewSheet,
  OverviewSheet,
  NarrationOverviewSheet,
  ShareDialog,
  ConfirmDialog,
  WorkspaceEmptyState,
  SandboxWakePane,
  PlanPicker,
  CreditsSummary,
  CreditsHistory,
  BillingPanel,
  OutcomeList,
  OrganisationMembers,
  resolveTransitionIcon,
  isAgentExecutingTransition,
} from './composites';
export {
  Icon,
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  CardAction,
  Badge,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectLabel,
  SelectSeparator,
  Input,
  Label,
  Separator,
  Checkbox,
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
  Alert,
  AlertTitle,
  AlertDescription,
  ThemeProvider,
  THEMES,
  applyTheme,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from './primitives';
export type {
  ConfirmDialogProps,
  ShareDialogProps,
  ShareItem,
  ExpiryDuration,
  SideSheetProps,
  SceneReviewSheetProps,
  SceneReviewComment,
  SceneCommentStatus,
  SceneCommentHistoryStep,
  OverviewSheetProps,
  NarrationOverviewSheetProps,
  OverviewBadge,
  OverviewMetadataItem,
  NarrationData,
  AccountDialogProps,
  AccountButtonProps,
  AccountUser,
  AccountItem,
  PlanPickerProps,
  PlanItem,
  CreditsSummaryProps,
  IncludedCredits,
  AddOnCredits,
  CreditsHistoryProps,
  CreditHistoryItem,
  BillingPanelProps,
  BillingInvoice,
  PaymentMethodInfo,
  OutcomeListProps,
  ComputerOutcome,
  OrganisationMembersProps,
  OrganisationMember,
  OrganisationRole,
  StoriesBarProps,
  StoryItem,
  SpeechInputProps,
  ApprovalCardProps,
  ActionRequest,
  ReviewConfig,
  ProjectSwitcherProps,
  ProjectSwitcherItem,
  Project,
  FormReportsDrawerFormProps,
  SessionHeaderProps,
  ChatSessionInfo,
  AppBreadcrumbProps,
  BreadcrumbItemData,
  PromptInputBlockProps,
  PromptInputContextProps,
  PromptInputControllerProps,
  AttachmentsContext,
  TextInputContext,
  PromptInputProviderProps,
  AttachmentAction,
  AttachmentActionItem,
  AttachmentActionGroup,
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
  TaskQueueProps,
  TaskItem,
  TaskStatus,
  UserMessageSelection,
  OrchestratorQuestionData,
  OrchestratorQuestionOption,
} from './composites';
export type {
  SiteHeaderProps,
  NavItem,
  NavDropdownItem,
  AnnouncementBannerProps,
  SolutionsLayoutProps,
  SolutionTab,
  FeatureCardProps,
  FeatureCardAction,
  ShowcaseGalleryProps,
  ShowcaseCardProps,
  ShowcaseItem,
  ProcessStepsProps,
  ProcessStepItem,
  CtaBannerProps,
  CtaBannerAction,
  FaqSectionProps,
  FaqItem,
  WorkspaceEmptyStateProps,
  SandboxWakePaneProps,
  WorkspaceWakeStatus,
} from './composites';

export {
  WorkflowCanvas,
  getLayoutedElements,
  sectionsToCanvas,
  SectionLayout,
  ExpoAppPreview,
  HeroSection,
  FeatureSection,
  PromptTaskQueue,
  PromptInputWithQueue,
  StoryPlayer,
  ScenePlayer,
} from './blocks';
export type {
  SectionLayoutSection,
  ExpoAppPreviewProps,
  HeroSectionProps,
  FeatureSectionProps,
  PromptTaskQueueProps,
  PromptInputWithQueueProps,
  StoryPlayerProps,
  ScenePlayerProps,
  StorySegment,
  SceneItem,
} from './blocks';

// NavigationMenu and Primitives
export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
  navigationMenuTriggerStyle,
} from './primitives/NavigationMenu';
export type {
  NavigationMenuProps,
  NavigationMenuListProps,
  NavigationMenuItemProps,
  NavigationMenuContentProps,
  NavigationMenuTriggerProps,
  NavigationMenuLinkProps,
  NavigationMenuIndicatorProps,
  NavigationMenuViewportProps,
} from './primitives/NavigationMenu';

// External library re-exports
export { ReactFlowProvider, applyNodeChanges, applyEdgeChanges, addEdge } from '@xyflow/react';
export type { Node, NodeChange, EdgeChange, Connection, OnConnectStartParams } from '@xyflow/react';

export { toast, Toaster } from 'sonner';
export type { ExternalToast, ToastT, ToasterProps } from 'sonner';

// Utilities
export { cn } from '@/lib/utils';
// Calendar days in the reader's time zone
export { formatDayLabel, dayKey, isSameDay, userTimeZone } from '@/lib/date';
export type { DayOptions } from '@/lib/date';
export { formatValue } from '@/lib/value-format';
export type { ValueFormat } from '@/lib/value-format';
// Analytics dashboard parts, composed by design-schema's analytics renderer
export { ChartPanel } from './blocks';
export type { ChartPanelProps, ChartPanelState, ChartPanelVisual } from './blocks';
export { DashboardSection, DashboardControl } from './composites';
export type { DashboardSectionProps, DashboardControlOption, DashboardControlProps } from './composites';
// The page's agent chat panel
export type { AppHeaderAgentToggleProps } from './composites';
// A loading state, as the chat panel shows while it opens its session
export { LoadingShimmer } from './composites';
export type { LoadingShimmerProps } from './composites';
export { ButtonSwitcher } from './composites';
export type { ButtonSwitcherProps, ButtonSwitcherItem } from './composites';

// Canvas agent-presence pin (registered as the `agentAnnotation` node type)
export { AgentAnnotation } from './composites';
export type { AgentAnnotationNodeData, AgentAnnotationStatus } from './composites';

// Device preview composites (canvas + toolbar)
export { DevicePreviewNode, DEVICE_PRESETS, DEFAULT_PRESET_ID, getPreset, DevicePreviewToolbar } from './composites';
export type {
  DevicePreset,
  DevicePreviewNodeData,
  DevicePreviewNodeType,
  DeviceScreenshotRequest,
  DevicePreviewToolbarProps,
  DevicePreviewRoute,
} from './composites';
