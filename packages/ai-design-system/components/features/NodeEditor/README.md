# WorkflowBuilder Feature

Visual workflow editor with a canvas, toolbar, version management, and undo/redo support. Composes WorkflowCanvas and WorkflowToolbar blocks.

## Architecture

- **Component Layer**: Pure UI component (`WorkflowBuilder.tsx`)
- **Hook Contract**: Interface definition (`useWorkflowBuilder.d.ts`)
- **Mock Implementation**: Storybook testing (`useWorkflowBuilder.mock.ts`)
- **Application Layer**: Real implementation (in your app)

## Usage

### In Your Application (implement hook with real API)

```tsx
// app/hooks/useWorkflowBuilder.ts
import type { UseWorkflowBuilderReturn } from 'ui-lib/components/features/WorkflowBuilder';

export function useWorkflowBuilder(workflowId?: string): UseWorkflowBuilderReturn {
  const [nodes, setNodes] = useState<WorkflowNode[]>([]);
  const [edges, setEdges] = useState<WorkflowEdge[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const onSave = async () => {
    setIsSaving(true);
    await api.saveWorkflow(workflowId, { nodes, edges });
    setIsSaving(false);
  };

  return {
    nodes, edges, workflowName, workflowVisibility,
    versions, currentVersionId, onVersionSelect,
    isSaving, hasUnsavedChanges, canUndo, canRedo,
    onNodesChange, onEdgesChange, onConnect,
    onSave, onCancel, onUndo, onRedo,
    workflows, currentWorkflowId,
    onWorkflowSelect,
  };
}
```

```tsx
// app/components/WorkflowBuilderContainer.tsx
import { WorkflowBuilder } from 'ui-lib/components/features/WorkflowBuilder';
import { useWorkflowBuilder } from '../hooks/useWorkflowBuilder';

export function WorkflowBuilderContainer({ workflowId }) {
  const state = useWorkflowBuilder(workflowId);

  return (
    <WorkflowBuilder
      nodes={state.nodes}
      edges={state.edges}
      workflowName={state.workflowName}
      versions={state.versions}
      currentVersionId={state.currentVersionId}
      isSaving={state.isSaving}
      hasUnsavedChanges={state.hasUnsavedChanges}
      canUndo={state.canUndo}
      canRedo={state.canRedo}
      onNodesChange={state.onNodesChange}
      onEdgesChange={state.onEdgesChange}
      onConnect={state.onConnect}
      onSave={state.onSave}
      onCancel={state.onCancel}
      onUndo={state.onUndo}
      onRedo={state.onRedo}
      onVersionSelect={state.onVersionSelect}
    />
  );
}
```

### In Storybook (use mock hook)

```tsx
import { WorkflowBuilder } from 'ui-lib/components/features/WorkflowBuilder';
import { useMockWorkflowBuilder } from 'ui-lib/components/features/WorkflowBuilder';

export const Default = () => {
  const state = useMockWorkflowBuilder();

  return <WorkflowBuilder {...state} />;
};
```

## Hook Contract

### `UseWorkflowBuilderReturn`

```typescript
interface UseWorkflowBuilderReturn {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  workflowName: string;
  workflowVisibility: 'public' | 'private';
  versions: WorkflowVersion[];
  currentVersionId: string;
  onVersionSelect: (versionId: string) => void;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  onSave: () => void;
  onCancel: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onWorkflowSelect: (workflowId: string) => void;
  workflows: Array<{ id: string; name: string }>;
  currentWorkflowId?: string;
}
```

## Component Props

### `WorkflowBuilderProps`

```typescript
interface WorkflowBuilderProps {
  workflowName?: string;
  versions?: WorkflowVersion[];
  currentVersionId?: string;
  onVersionSelect?: (versionId: string) => void;
  nodes?: WorkflowNode[];
  edges?: WorkflowEdge[];
  onNodesChange?: (changes: NodeChange[]) => void;
  onEdgesChange?: (changes: EdgeChange[]) => void;
  onConnect?: (connection: Connection) => void;
  isSaving?: boolean;
  hasUnsavedChanges?: boolean;
  canUndo?: boolean;
  canRedo?: boolean;
  onSave?: () => void;
  onCancel?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  showMinimap?: boolean;
  interactive?: boolean;
  className?: string;
}
```

## Files

- `WorkflowBuilder.tsx` - Main component implementation
- `WorkflowBuilder.stories.tsx` - Storybook stories and examples
- `WorkflowBuilder.behaviors.stories.tsx` - Behavior-driven stories
- `WorkflowBuilder.mocks.ts` - Shared mock data
- `useWorkflowBuilder.d.ts` - Hook contract definition
- `useWorkflowBuilder.mock.ts` - Mock implementation for testing
- `index.ts` - Public exports

## References

See `.kiro/skills/storybook-guidelines/references/feature-mock-and-hook-pattern.md`

## Selection, side panel and agent panel

| Prop | Meaning |
|---|---|
| `selection` | The selected node, and the item (a group's card or row) when one is selected. The edges that touch it (for a group item, its whole card) are highlighted |
| `onRowSelect` | An item of a group was selected: `(nodeId, itemId)` |
| `revealed`, `focus`, `onReveal` | Progressive disclosure on group canvases: the cards shown (`<groupNodeId>|<cardId>`), and › / ‹ on the focused card or row asking to show what it leads to or hide it again (each only where there is something to show or hide). Only the focused card shows its rows; edges are drawn only between shown cards of expanded groups; a partly shown group reads "<shown> of <total>"; columns with nothing shown are closed up |
| Selection-only edges | An edge whose data has `onSelection: true` is drawn only while the selection touches it |
| Group collapse | The editor holds which groups and cards are collapsed; a group's data gives the initial state |
| `sidePanel` | Docked beside the canvas, e.g. an inspector |
| `agentPanel` | The agent's chat. The toolbar's chat button (`message-circle`, "Ask the agent" / "Hide the agent") opens and closes it beside the canvas, as EvalDashboardFeature's agent panel does |
| `agentPanelAttention` | Opens the agent panel when it becomes true, e.g. when the agent asks for approval |
