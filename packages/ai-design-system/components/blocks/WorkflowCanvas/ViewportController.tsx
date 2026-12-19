"use client";

import {
  useReactFlow,
  useStore,
  useStoreApi,
  type ReactFlowState,
} from "@xyflow/react";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import {
  createViewportControllerState,
  DEFAULT_FIT_VIEW_OPTIONS,
  getGeometryKey,
  reduceViewportController,
  type NodeGeometrySnapshot,
  type ViewportAction,
  type ViewportControllerEvent,
  type ViewportMode,
} from "@/lib/workflow/viewport-controller";

const extractGeometry = (state: ReactFlowState): NodeGeometrySnapshot[] => {
  const snapshots: NodeGeometrySnapshot[] = [];
  for (const [id, internal] of state.nodeLookup) {
    snapshots.push({
      id,
      x: internal.internals.positionAbsolute.x,
      y: internal.internals.positionAbsolute.y,
      width: internal.measured?.width ?? internal.width ?? 0,
      height: internal.measured?.height ?? internal.height ?? 0,
    });
  }
  return snapshots;
};

const selectGeometryKey = (state: ReactFlowState) => getGeometryKey(extractGeometry(state));

const selectSelectedNodeId = (state: ReactFlowState): string | undefined => {
  for (const [id, internal] of state.nodeLookup) {
    if (internal.selected) return id;
  }
  return undefined;
};

export interface UseViewportControllerOptions {
  containerRef: RefObject<HTMLDivElement | null>;
  resetKey?: string | number;
  anchorNodeId?: string;
}

/**
 * Coordinates canvas viewport framing across container resizes, node expand/collapse,
 * background node changes, manual user pan/zoom, and context resets.
 */
export function useViewportController({
  containerRef,
  resetKey,
  anchorNodeId,
}: UseViewportControllerOptions) {
  const { fitView, getViewport, setViewport } = useReactFlow();
  const storeApi = useStoreApi();
  const geometryKey = useStore(selectGeometryKey);
  const selectedNodeId = useStore(selectSelectedNodeId);
  const effectiveAnchorId = anchorNodeId ?? selectedNodeId;

  const stateRef = useRef(createViewportControllerState(resetKey));
  const [mode, setMode] = useState<ViewportMode>("auto-fit");
  const pendingActionRef = useRef<ViewportAction | null>(null);
  const rafRef = useRef<number | null>(null);
  const programmaticUntilRef = useRef(0);

  const runAction = useCallback(
    (action: ViewportAction) => {
      if (action.type === "fit") {
        programmaticUntilRef.current = Date.now() + DEFAULT_FIT_VIEW_OPTIONS.duration + 80;
        void fitView(DEFAULT_FIT_VIEW_OPTIONS);
        return;
      }
      if (action.type === "anchor-shift") {
        const vp = getViewport();
        programmaticUntilRef.current = Date.now() + 80;
        void setViewport({
          x: vp.x - action.dx * vp.zoom,
          y: vp.y - action.dy * vp.zoom,
          zoom: vp.zoom,
        });
      }
    },
    [fitView, getViewport, setViewport],
  );

  const scheduleAction = useCallback(
    (action: ViewportAction) => {
      if (action.type === "noop") return;
      const queued = pendingActionRef.current;
      if (queued?.type === "fit" || action.type === "fit") {
        pendingActionRef.current = { type: "fit" };
      } else if (queued?.type === "anchor-shift") {
        pendingActionRef.current = {
          type: "anchor-shift",
          dx: queued.dx + action.dx,
          dy: queued.dy + action.dy,
        };
      } else {
        pendingActionRef.current = action;
      }
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const next = pendingActionRef.current;
        pendingActionRef.current = null;
        if (next) runAction(next);
      });
    },
    [runAction],
  );

  const dispatch = useCallback(
    (event: ViewportControllerEvent) => {
      const { state, action } = reduceViewportController(stateRef.current, event);
      stateRef.current = state;
      setMode(state.mode);
      scheduleAction(action);
    },
    [scheduleAction],
  );

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        if (pendingActionRef.current?.type === "fit") {
          stateRef.current = { ...stateRef.current, pendingFit: true };
        }
        pendingActionRef.current = null;
      }
    };
  }, []);

  // Context switch (level, version, release, route) resets back to auto-fit.
  useEffect(() => {
    dispatch({ type: "reset", resetKey });
  }, [resetKey, dispatch]);

  // Container size changes (hidden-to-visible tabs, InspectorSheet, ChatPanel).
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      dispatch({
        type: "containerResize",
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [containerRef, dispatch]);

  // Node measurement / add / remove / expand / collapse changes.
  useEffect(() => {
    const nodes = extractGeometry(storeApi.getState());
    // Compute measurement readiness from nodeLookup directly: when controlled nodes omit `onNodesChange`,
    // `@xyflow/react`'s `updateNodeInternals` populates `measured` without re-running `setNodes` to flip `s.nodesInitialized`.
    const allMeasured = nodes.length > 0 && nodes.every((n) => n.width > 0 && n.height > 0);
    dispatch({
      type: "geometryChange",
      nodes,
      nodesInitialized: allMeasured,
      anchorNodeId: effectiveAnchorId,
    });
  }, [geometryKey, effectiveAnchorId, storeApi, dispatch]);

  // Cmd/Ctrl + / explicitly re-fits and re-arms auto-fit.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "/") {
        event.preventDefault();
        dispatch({ type: "explicitFit" });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dispatch]);

  const handleMoveStart = useCallback(
    (event: MouseEvent | TouchEvent | null) => {
      if (!event || Date.now() < programmaticUntilRef.current) return;
      dispatch({ type: "userInteract" });
    },
    [dispatch],
  );

  const handleUserZoom = useCallback(() => {
    dispatch({ type: "userInteract" });
  }, [dispatch]);

  const handleFitView = useCallback(() => {
    programmaticUntilRef.current = Date.now() + DEFAULT_FIT_VIEW_OPTIONS.duration + 80;
    dispatch({ type: "explicitFit", alreadyFitted: true });
  }, [dispatch]);

  return {
    mode,
    handleMoveStart,
    handleUserZoom,
    handleFitView,
  };
}
