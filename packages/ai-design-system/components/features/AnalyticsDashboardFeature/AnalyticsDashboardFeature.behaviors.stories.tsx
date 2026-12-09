import type { Meta, StoryObj } from "@storybook/react"
import { expect, fn, userEvent, waitFor, within } from "@storybook/test"
import { ChartPanel } from "@/components/blocks/ChartPanel"
import { DashboardSection } from "@/components/composites/DashboardSection"
import { AnalyticsDashboardFeature } from "./AnalyticsDashboardFeature"
import { mockDashboards, mockDraftPanels, mockLoadingPanels, mockSubscriptionPanels, type MockPanel } from "./AnalyticsDashboardFeature.mocks"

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

const meta = {
  title: "Features/AnalyticsDashboardFeature/Behaviors",
  component: AnalyticsDashboardFeature,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof AnalyticsDashboardFeature>

export default meta
type Story = StoryObj<typeof meta>

/** Selecting a dashboard in the list asks for it. */
export const SelectDashboard: Story = {
  args: {
    mode: "released",
    dashboards: mockDashboards,
    currentDashboardId: "subscriptions",
    page: pageOf(mockSubscriptionPanels),
    onDashboardChange: fn(),
    onRefresh: fn(),
    className: "h-dvh",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByText("Orders"))
    await waitFor(() => expect(args.onDashboardChange).toHaveBeenCalledWith("orders"))
  },
}

/** The refresh button reloads the dashboard. */
export const Refresh: Story = {
  args: {
    mode: "released",
    dashboards: mockDashboards,
    currentDashboardId: "subscriptions",
    page: pageOf(mockSubscriptionPanels),
    onDashboardChange: fn(),
    onRefresh: fn(),
    className: "h-dvh",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole("button", { name: "Refresh dashboard" }))
    await waitFor(() => expect(args.onRefresh).toHaveBeenCalled())
  },
}

/** Every ready panel names its release, build and the late events left out. */
export const Provenance: Story = {
  args: {
    mode: "released",
    dashboards: mockDashboards,
    currentDashboardId: "subscriptions",
    page: pageOf(mockSubscriptionPanels),
    className: "h-dvh",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect((await canvas.findAllByText("Release 1.0.42")).length).toBeGreaterThan(0)
    expect((await canvas.findAllByText("Late events left out: order.placed 3")).length).toBeGreaterThan(0)
  },
}

/** A draft: a panel for a metric not yet released shows why instead of a value. */
export const DraftWithUnreleasedMetric: Story = {
  args: {
    mode: "draft",
    dashboards: [mockDashboards[0]!],
    currentDashboardId: "subscriptions",
    page: pageOf(mockDraftPanels),
    className: "h-dvh",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(await canvas.findByText("Subscriptions (draft)")).toBeInTheDocument()
    expect(await canvas.findByText(/Available after release/)).toBeInTheDocument()
  },
}

/** Panels loading: each card is marked busy. */
export const Loading: Story = {
  args: {
    mode: "released",
    dashboards: mockDashboards,
    currentDashboardId: "subscriptions",
    page: pageOf(mockLoadingPanels),
    className: "h-dvh",
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll('[aria-busy="true"]').length).toBe(mockLoadingPanels.length))
  },
}

/** No dashboards in a Builder session yet. */
export const DraftEmpty: Story = {
  args: {
    mode: "draft",
    dashboards: [],
    currentDashboardId: null,
    onRefresh: fn(),
    className: "h-dvh",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(await canvas.findByText("No dashboards in this session yet")).toBeInTheDocument()
  },
}
