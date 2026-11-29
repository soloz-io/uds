# UnifiedFlowBuilder (template)

A workflow's lifecycle and the agent packs it delegates to, copied from Waypoint's flow-builder STS and Agent Pack levels. Built only from the `NodeEditor` and `InspectorSheet` features.

| Behaviour | Waypoint reference (`ui-flow-builder/src/components/UnifiedFlowBuilder.tsx`) |
|---|---|
| Clicking a transition shows its lifecycle (Before, During, After) in the inspector sheet | `handleNodeClick`, `buildTransitionSpec` |
| Selecting a step that sends to a pack opens the pack's DAG; it is the only way in | `handleStepSelect` |
| Breadcrumbs: the workflow, then "<pack> (Pack)"; the first goes back | `drillIntoAgentPack`, `handleBreadcrumbClick` |
| Clicking an edge clears the inspector | `handleEdgeClick` |

The consumer compiles the graphs (laid out) and builds the lifecycle of the selected transition.

Hook contract: `useUnifiedFlowBuilder.d.ts`. Mock: `useUnifiedFlowBuilder.mock.ts`.
