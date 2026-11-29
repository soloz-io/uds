import type * as React from "react"

export interface AnnouncementBannerProps {
  message: React.ReactNode
  actionText?: string
  href?: string
  onAction?: () => void
  /** "link" (default): the action is underlined text, and the whole banner is clickable. "button": a primary button. */
  actionVariant?: "link" | "button"
  className?: string
}
