import { describe, expect, it } from "vitest";
import {
  createViewportControllerState,
  reduceViewportController,
  type NodeGeometrySnapshot,
  type ViewportAction,
  type ViewportControllerEvent,
  type ViewportControllerState,
} from "@/lib/workflow/viewport-controller";

const n = (id: string, x = 0, y = 0, width = 288, height = 160): NodeGeometrySnapshot => ({
  id,
  x,
  y,
  width,
  height,
});

function dispatch(state: ViewportControllerState, event: ViewportControllerEvent): [ViewportControllerState, ViewportAction] {
  const res = reduceViewportController(state, event);
  return [res.state, res.action];
}

describe("viewport-controller", () => {
  it("Flow 1: fits on initial load and when transitioning from hidden (0x0) to visible", () => {
    let state = createViewportControllerState("ontology");
    let action: ViewportAction;

    // Hidden tab renders nodes before container has non-zero bounds
    [state, action] = dispatch(state, { type: "geometryChange", nodes: [n("a")], nodesInitialized: true });
    expect(action).toEqual({ type: "noop" });
    expect(state.pendingFit).toBe(true);

    // Tab becomes visible -> immediately fits
    [state, action] = dispatch(state, { type: "containerResize", width: 1200, height: 800 });
    expect(action).toEqual({ type: "fit" });
    expect(state.mode).toBe("auto-fit");
    expect(state.pendingFit).toBe(false);

    // Hiding again (0x0) then showing re-fits cleanly
    [state, action] = dispatch(state, { type: "containerResize", width: 0, height: 0 });
    expect(action).toEqual({ type: "noop" });
    [state, action] = dispatch(state, { type: "containerResize", width: 1200, height: 800 });
    expect(action).toEqual({ type: "fit" });
  });

  it("Flow 2: switching context (resetKey) re-arms auto-fit even from manual zoom", () => {
    let state = createViewportControllerState("ontology");
    [state] = dispatch(state, { type: "containerResize", width: 1000, height: 700 });
    [state] = dispatch(state, { type: "geometryChange", nodes: [n("a")], nodesInitialized: true });
    [state] = dispatch(state, { type: "userInteract" });
    expect(state.mode).toBe("manual");

    const [nextState, action] = dispatch(state, { type: "reset", resetKey: "workflow:order" });
    expect(nextState.mode).toBe("auto-fit");
    expect(action).toEqual({ type: "fit" });
  });

  it("Flow 3 & 4: auto-fits on expand/collapse and reveal when in auto-fit, stays put in manual zoom", () => {
    let state = createViewportControllerState("ontology");
    let action: ViewportAction;
    [state] = dispatch(state, { type: "containerResize", width: 1000, height: 700 });
    [state] = dispatch(state, {
      type: "geometryChange",
      nodes: [n("biz", 0, 0, 288, 120), n("metric", 384, 0, 288, 160)],
      nodesInitialized: true,
    });

    // Expanding Metric card grows measured height and shifts nothing -> auto-fits
    [state, action] = dispatch(state, {
      type: "geometryChange",
      nodes: [n("biz", 0, 0, 288, 120), n("metric", 384, 0, 288, 640)],
      nodesInitialized: true,
    });
    expect(action).toEqual({ type: "fit" });

    // Collapsing back -> auto-fits again
    [state, action] = dispatch(state, {
      type: "geometryChange",
      nodes: [n("biz", 0, 0, 288, 120), n("metric", 384, 0, 288, 160)],
      nodesInitialized: true,
    });
    expect(action).toEqual({ type: "fit" });

    // User zooms in on Metric -> manual mode blocks full-graph zoom-out on expand
    [state] = dispatch(state, { type: "userInteract" });
    [state, action] = dispatch(state, {
      type: "geometryChange",
      nodes: [n("biz", 0, 0, 288, 120), n("metric", 384, 0, 288, 640)],
      nodesInitialized: true,
      anchorNodeId: "metric",
    });
    expect(action).toEqual({ type: "noop" });
  });

  it("Flow 5: ignores status/selection churn, auto-fits background additions in auto-fit, and anchors focused node in manual mode", () => {
    let state = createViewportControllerState("ontology");
    let action: ViewportAction;
    [state] = dispatch(state, { type: "containerResize", width: 1000, height: 700 });
    [state] = dispatch(state, {
      type: "geometryChange",
      nodes: [n("biz", 0, 0, 288, 120), n("metric", 384, 0, 288, 160)],
      nodesInitialized: true,
    });

    // Identical geometry (e.g. status polling or highlight change) -> noop
    [state, action] = dispatch(state, {
      type: "geometryChange",
      nodes: [n("metric", 384, 0, 288, 160), n("biz", 0, 0, 288, 120)],
      nodesInitialized: true,
    });
    expect(action).toEqual({ type: "noop" });

    // Unmeasured intermediate render -> waits cleanly until nodesInitialized is true
    [state, action] = dispatch(state, {
      type: "geometryChange",
      nodes: [n("biz", 0, 0, 288, 120), n("metric", 384, 0, 288, 160), n("extra", 768, 0, 0, 0)],
      nodesInitialized: false,
    });
    expect(action).toEqual({ type: "noop" });

    // Background add finishes measuring in auto-fit -> fits
    [state, action] = dispatch(state, {
      type: "geometryChange",
      nodes: [n("biz", 0, 0, 288, 120), n("metric", 384, 0, 288, 160), n("extra", 768, 0, 288, 140)],
      nodesInitialized: true,
    });
    expect(action).toEqual({ type: "fit" });

    // User zooms into "metric" -> another node appears above it in column 1, pushing metric down by 200px
    [state] = dispatch(state, { type: "userInteract" });
    [state, action] = dispatch(state, {
      type: "geometryChange",
      nodes: [
        n("biz", 0, 0, 288, 120),
        n("above", 384, 0, 288, 168),
        n("metric", 384, 200, 288, 160),
        n("extra", 768, 0, 288, 140),
      ],
      nodesInitialized: true,
      anchorNodeId: "metric",
    });
    expect(action).toEqual({ type: "anchor-shift", dx: 0, dy: 200 });
  });

  it("Flow 6: re-fits on side-panel container resize in auto-fit mode, stays still in manual mode", () => {
    let state = createViewportControllerState("ontology");
    let action: ViewportAction;
    [state] = dispatch(state, { type: "containerResize", width: 1200, height: 800 });
    [state] = dispatch(state, { type: "geometryChange", nodes: [n("a")], nodesInitialized: true });

    // Inspector / Chat panel shrinks container -> re-fits
    [state, action] = dispatch(state, { type: "containerResize", width: 820, height: 800 });
    expect(action).toEqual({ type: "fit" });

    // Same size -> noop
    [state, action] = dispatch(state, { type: "containerResize", width: 820, height: 800 });
    expect(action).toEqual({ type: "noop" });

    // Manual zoom -> panel resize does not override zoom
    [state] = dispatch(state, { type: "userInteract" });
    [state, action] = dispatch(state, { type: "containerResize", width: 1200, height: 800 });
    expect(action).toEqual({ type: "noop" });
  });

  it("Flow 7: explicit Fit View or Cmd+/ re-arms auto-fit mode", () => {
    let state = createViewportControllerState("ontology");
    let action: ViewportAction;
    [state] = dispatch(state, { type: "containerResize", width: 1000, height: 700 });
    [state] = dispatch(state, { type: "geometryChange", nodes: [n("a")], nodesInitialized: true });
    [state] = dispatch(state, { type: "userInteract" });
    expect(state.mode).toBe("manual");

    // Cmd+/ shortcut
    [state, action] = dispatch(state, { type: "explicitFit" });
    expect(state.mode).toBe("auto-fit");
    expect(action).toEqual({ type: "fit" });

    // Controls Fit button (alreadyFitted avoids double fitView call while re-arming auto-fit)
    [state] = dispatch(state, { type: "userInteract" });
    [state, action] = dispatch(state, { type: "explicitFit", alreadyFitted: true });
    expect(state.mode).toBe("auto-fit");
    expect(action).toEqual({ type: "noop" });
  });
});
