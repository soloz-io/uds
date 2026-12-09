import type React from "react"

export interface DashboardSectionProps {
  title: string
  description?: string
  children: React.ReactNode
  className?: string
}
