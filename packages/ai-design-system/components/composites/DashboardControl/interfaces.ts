export interface DashboardControlOption {
  id: string
  label: string
}

export interface DashboardControlProps {
  label: string
  options: DashboardControlOption[]
  /** The id of the option in force */
  value: string
  onValueChange: (value: string) => void
  /** `select`: a dropdown, `segmented`: every option visible at once */
  variant: "select" | "segmented"
  className?: string
}
