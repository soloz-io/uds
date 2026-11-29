# InspectorSheet

The inline side sheet that shows the lifecycle of the transition selected on a workflow canvas, copied from Waypoint's flow-builder `ContextInspector`. The consumer builds the lifecycle (Waypoint: `buildTransitionSpec`).

| Prop | Meaning |
|---|---|
| `open`, `onClose` | Whether the sheet shows; closing asks the consumer |
| `title`, `description`, `icon` | The transition: its label, its description ("State Transition Step" by default), its type's icon |
| `groups` | Its steps, grouped Before, During and After; a step that sends to a pack is clickable |
| `selectedFileId`, `onFileSelect`, `disableItemClick` | Selecting a step: the consumer opens the pack it delegates to |

Hook contract: `useInspectorSheet.d.ts`. Mock: `useInspectorSheet.mock.ts`.
