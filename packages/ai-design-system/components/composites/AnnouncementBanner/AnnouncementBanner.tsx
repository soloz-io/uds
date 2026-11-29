"use client"

import * as React from "react"
import { Button } from "@/components/primitives/Button"
import { cn } from "@/lib/utils"
import type { AnnouncementBannerProps } from "./interfaces"

export const AnnouncementBanner = React.memo<AnnouncementBannerProps>(
  ({ message, actionText, href, onAction, actionVariant = "link", className }) => {
    // A banner with a button action: the message, and the action as a primary button.
    if (actionVariant === "button") {
      return (
        <div className={cn("flex w-full items-center gap-3 border-b bg-muted/40 py-2 px-4", className)}>
          <div className="min-w-0 flex-1 text-sm text-foreground">{message}</div>
          {actionText && (onAction || href) && (
            <Button size="sm" className="h-7 shrink-0 text-xs" onClick={onAction} {...(href && !onAction ? { asChild: true } : {})}>
              {href && !onAction ? <a href={href}>{actionText}</a> : actionText}
            </Button>
          )}
        </div>
      )
    }
    const content = (
      <div className="flex items-center justify-center gap-2 text-sm text-foreground hover:opacity-80 transition-opacity">
        <span>{message}</span>
        {actionText && <span className="font-medium underline">{actionText}</span>}
      </div>
    )

    return (
      <div
        className={cn(
          "w-full border-b bg-muted/40 py-2.5 px-4 text-center",
          className
        )}
      >
        {href ? (
          <a
            href={href}
            onClick={(e) => {
              if (onAction) {
                e.preventDefault()
                onAction()
              }
            }}
            className="inline-block"
          >
            {content}
          </a>
        ) : onAction ? (
          <button type="button" onClick={onAction} className="inline-block cursor-pointer">
            {content}
          </button>
        ) : (
          content
        )}
      </div>
    )
  }
)

AnnouncementBanner.displayName = "AnnouncementBanner"
