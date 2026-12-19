export type ViewportMode = "auto-fit" | "manual";

export interface NodeGeometrySnapshot {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ViewportControllerState {
  mode: ViewportMode;
  pendingFit: boolean;
  lastResetKey?: string | number;
  geometry: NodeGeometrySnapshot[];
  geometryKey: string;
  containerReady: boolean;
  containerWidth: number;
  containerHeight: number;
}

export type ViewportControllerEvent =
  | { type: "reset"; resetKey?: string | number }
  | { type: "containerResize"; width: number; height: number }
  | {
      type: "geometryChange";
      nodes: NodeGeometrySnapshot[];
      nodesInitialized: boolean;
      anchorNodeId?: string;
    }
  | { type: "userInteract" }
  | { type: "explicitFit"; alreadyFitted?: boolean };

export type ViewportAction =
  | { type: "noop" }
  | { type: "fit" }
  | { type: "anchor-shift"; dx: number; dy: number };

export const DEFAULT_MIN_ZOOM = 0.2;
export const DEFAULT_FIT_VIEW_OPTIONS = { padding: 0.2, duration: 300 } as const;

const round = (n: number) => Math.round(n);

/** Stable signature of node IDs, positions, and measured bounds (ignores data/status/selection churn). */
export function getGeometryKey(nodes: NodeGeometrySnapshot[]): string {
  if (!nodes.length) return "";
  return [...nodes]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((n) => `${n.id}:${round(n.x)},${round(n.y)},${round(n.width)}x${round(n.height)}`)
    .join("|");
}

/** Position delta of an anchored node between two snapshots so manual zoom stays pinned when siblings shift it. */
export function computeAnchorDelta(
  prev: NodeGeometrySnapshot[],
  next: NodeGeometrySnapshot[],
  anchorNodeId?: string,
): { dx: number; dy: number } | null {
  if (!anchorNodeId) return null;
  const before = prev.find((n) => n.id === anchorNodeId);
  const after = next.find((n) => n.id === anchorNodeId);
  if (!before || !after) return null;
  const dx = round(after.x) - round(before.x);
  const dy = round(after.y) - round(before.y);
  return dx === 0 && dy === 0 ? null : { dx, dy };
}

export function createViewportControllerState(resetKey?: string | number): ViewportControllerState {
  return {
    mode: "auto-fit",
    pendingFit: true,
    lastResetKey: resetKey,
    geometry: [],
    geometryKey: "",
    containerReady: false,
    containerWidth: 0,
    containerHeight: 0,
  };
}

/**
 * Pure state machine deciding whether the canvas should auto-fit, preserve manual zoom/pan,
 * or shift the viewport to follow an anchored node when layout geometry updates.
 */
export function reduceViewportController(
  state: ViewportControllerState,
  event: ViewportControllerEvent,
): { state: ViewportControllerState; action: ViewportAction } {
  switch (event.type) {
    case "reset": {
      if (event.resetKey === state.lastResetKey) {
        return { state, action: { type: "noop" } };
      }
      const canFitNow = state.containerReady && state.geometry.length > 0;
      return {
        state: {
          ...state,
          mode: "auto-fit",
          pendingFit: !canFitNow,
          lastResetKey: event.resetKey,
        },
        action: canFitNow ? { type: "fit" } : { type: "noop" },
      };
    }

    case "containerResize": {
      const width = round(event.width);
      const height = round(event.height);
      if (width <= 0 || height <= 0) {
        return {
          state: {
            ...state,
            containerReady: false,
            containerWidth: 0,
            containerHeight: 0,
          },
          action: { type: "noop" },
        };
      }
      const becameReady = !state.containerReady;
      const sizeChanged = width !== state.containerWidth || height !== state.containerHeight;
      if (!becameReady && !sizeChanged) {
        return { state, action: { type: "noop" } };
      }
      const shouldFit = (state.mode === "auto-fit" || state.pendingFit) && state.geometry.length > 0;
      return {
        state: {
          ...state,
          containerReady: true,
          containerWidth: width,
          containerHeight: height,
          pendingFit: shouldFit ? false : state.pendingFit,
        },
        action: shouldFit ? { type: "fit" } : { type: "noop" },
      };
    }

    case "geometryChange": {
      if (event.nodes.length === 0) {
        return {
          state: state.geometryKey ? { ...state, geometry: [], geometryKey: "" } : state,
          action: { type: "noop" },
        };
      }
      if (!event.nodesInitialized) {
        return { state, action: { type: "noop" } };
      }
      const nextKey = getGeometryKey(event.nodes);
      const geometryChanged = nextKey !== state.geometryKey;
      if (!geometryChanged && !state.pendingFit) {
        return { state, action: { type: "noop" } };
      }
      const prevGeometry = state.geometry;
      const nextState: ViewportControllerState = geometryChanged
        ? { ...state, geometry: event.nodes, geometryKey: nextKey }
        : state;

      if (state.mode === "auto-fit" || state.pendingFit) {
        return {
          state: { ...nextState, pendingFit: !state.containerReady },
          action: state.containerReady ? { type: "fit" } : { type: "noop" },
        };
      }
      const delta = computeAnchorDelta(prevGeometry, event.nodes, event.anchorNodeId);
      return {
        state: nextState,
        action: delta ? { type: "anchor-shift", ...delta } : { type: "noop" },
      };
    }

    case "userInteract":
      if (state.mode === "manual" && !state.pendingFit) {
        return { state, action: { type: "noop" } };
      }
      return {
        state: { ...state, mode: "manual", pendingFit: false },
        action: { type: "noop" },
      };

    case "explicitFit":
      return {
        state: {
          ...state,
          mode: "auto-fit",
          pendingFit: !event.alreadyFitted && (state.geometry.length === 0 || !state.containerReady),
        },
        action: !event.alreadyFitted && state.geometry.length > 0 && state.containerReady ? { type: "fit" } : { type: "noop" },
      };
  }
}
