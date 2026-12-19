import { Background, ReactFlow, type ReactFlowProps } from "@xyflow/react";
import type { ReactNode } from "react";
import "@xyflow/react/dist/style.css";
import { DEFAULT_FIT_VIEW_OPTIONS, DEFAULT_MIN_ZOOM } from "@/lib/workflow/viewport-controller";
import { Controls } from "./controls";

type CanvasProps = ReactFlowProps & {
  children?: ReactNode;
  showControls?: boolean;
};

export const Canvas = ({
  children,
  panOnDrag = false,
  selectionOnDrag,
  showControls = true,
  minZoom = DEFAULT_MIN_ZOOM,
  fitViewOptions = DEFAULT_FIT_VIEW_OPTIONS,
  ...props
}: CanvasProps) => (
  <ReactFlow
    deleteKeyCode={["Backspace", "Delete"]}
    fitView
    fitViewOptions={fitViewOptions}
    minZoom={minZoom}
    panOnScroll
    proOptions={{ hideAttribution: true }}
    zoomOnDoubleClick={false}
    panOnDrag={panOnDrag}
    selectionOnDrag={selectionOnDrag !== undefined ? selectionOnDrag : !panOnDrag}
    {...props}
  >
    <Background bgColor="var(--sidebar)" />
    {showControls && <Controls />}
    {children}
  </ReactFlow>
);
