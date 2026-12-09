import type React from "react";
import type { ButtonSwitcherProps } from "@/components/composites/ButtonSwitcher/ButtonSwitcher";
import type { ChatToggleButtonProps } from "@/components/composites/ChatToggleButton/ChatToggleButton";

export interface TabItem {
  value: string;
  label: string;
}

/** The page's agent chat toggle: shown at the header's end, beside its actions. */
export interface AppHeaderAgentToggleProps {
  /** Whether the agent panel is open */
  open: boolean;
  onToggle: () => void;
  /** Who the chat is with, e.g. "Ask the eval agent"; the button's accessible name */
  label: string;
}

export interface AppHeaderProps {
  title?: React.ReactNode;
  actions?: React.ReactNode;
  tabs?: TabItem[];
  defaultTab?: string;
  activeTab?: string;
  value?: string;
  onTabChange?: (value: string) => void;
  tabsPosition?: 'left' | 'center' | 'right';
  className?: string;
  showSidebarToggle?: boolean;
  showTitle?: boolean;
  buttonSwitcherProps?: ButtonSwitcherProps;
  chatToggleProps?: ChatToggleButtonProps;
  agentToggleProps?: AppHeaderAgentToggleProps;
}
