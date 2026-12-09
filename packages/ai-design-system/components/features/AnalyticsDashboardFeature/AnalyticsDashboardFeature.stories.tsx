import type { Meta, StoryObj } from "@storybook/react"
import { fn } from "@storybook/test"
import { ChartPanel } from "@/components/blocks/ChartPanel"
import { DashboardSection } from "@/components/composites/DashboardSection"
import { AnalyticsDashboardFeature } from "./AnalyticsDashboardFeature"
import { mockDashboards, mockLoadError, mockLoadingPanels, mockOrdersPanels, mockSubscriptionPanels, type MockPanel } from "./AnalyticsDashboardFeature.mocks"

/** Places panels the way an agent's page design would: a titled section of two columns. */
const pageOf = (panels: MockPanel[]) => (
  <DashboardSection title="Overview" description="The panels of this dashboard, placed by its page.">
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {panels.map(({ id, ...panel }) => (
        <ChartPanel key={id} {...panel} />
      ))}
    </div>
  </DashboardSection>
)
import { useAnalyticsDashboardFeatureMock } from "./useAnalyticsDashboardFeature.mock"

/**
 * AnalyticsDashboardFeature
 *
 * A business's analytics dashboards: the list on one side, the selected
 * dashboard's panels on the other, laid out with SectionLayout. The same
 * feature renders the draft an agent is building in a Builder session
 * (`mode: "draft"`) and the dashboards of the active release on the Analytics
 * page (`mode: "released"`).
 *
 * ## Features
 * - The selected dashboard's page is designed by an agent and passed in rendered (`page`)
 * - Its panels are stat, line, area, bar, stacked bar, table, heatmap and funnel charts
 * - Every ready panel names its release, the build it read and the late events left out
 * - A panel that can't be drawn shows why, never a placeholder value
 * - No editing controls: dashboards change only through the agent that builds them
 *
 * ## Accessibility
 * - Charts carry an accessible label; heatmap and table values are text, never colour alone
 * - Loading panels set `aria-busy`; unavailable panels announce their reason as a status
 * - The dashboard list and refresh button are keyboard operable
 *
 * ## Usage Guidelines
 *
 * ### Do's
 * - Render `page` from the agent's spec with design-schema's analytics preset
 * - Use `mode: "draft"` only for a Builder session's uncommitted dashboards
 *
 * ### Don'ts
 * - Don't fill a refused panel with a value
 * - Don't add editing controls; changes go through the agent and the release flow
 */
const meta = {
  title: "Features/AnalyticsDashboardFeature",
  component: AnalyticsDashboardFeature,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof AnalyticsDashboardFeature>

export default meta
type Story = StoryObj<typeof meta>

/** The active release's Subscriptions dashboard. */
export const Default: Story = {
  args: {
    mode: "released",
    dashboards: mockDashboards,
    currentDashboardId: "subscriptions",
    page: pageOf(mockSubscriptionPanels),
    isLoading: false,
    error: null,
    onDashboardChange: fn(),
    onRefresh: fn(),
    className: "h-dvh",
  },
}

/** No dashboards released yet. */
export const Empty: Story = {
  args: {
    mode: "released",
    dashboards: [],
    currentDashboardId: null,
    isLoading: false,
    error: null,
    onDashboardChange: fn(),
    onRefresh: fn(),
    className: "h-dvh",
  },
}

/** The dashboards couldn't be loaded. */
export const Error: Story = {
  args: {
    mode: "released",
    dashboards: mockDashboards,
    currentDashboardId: "subscriptions",
    isLoading: false,
    error: mockLoadError,
    onDashboardChange: fn(),
    onRefresh: fn(),
    className: "h-dvh",
  },
}

/** Switching dashboards reloads the page; refresh reloads it. */
export const WithStateManagement: Story = {
  render: () => {
    const hook = useAnalyticsDashboardFeatureMock()
    return (
      <AnalyticsDashboardFeature
        mode={hook.mode}
        dashboards={hook.dashboards}
        currentDashboardId={hook.currentDashboardId}
        page={pageOf(hook.isLoading ? mockLoadingPanels : hook.currentDashboardId === "orders" ? mockOrdersPanels : mockSubscriptionPanels)}
        isLoading={hook.isLoading}
        error={hook.error}
        onDashboardChange={hook.onDashboardChange}
        onRefresh={hook.onRefresh}
        className="h-dvh"
      />
    )
  },
}
