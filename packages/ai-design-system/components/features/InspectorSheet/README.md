# InspectorSheet

The inspector panel docked beside a canvas: the selected item in groups of rows. For a transition these are its lifecycle steps, as Waypoint's flow-builder `ContextInspector` shows them (built by `buildTransitionSpec`); for any other item, whatever groups the consumer builds. Read-only: selecting a row only reports it.

| Prop | Meaning |
|---|---|
| `open`, `onClose` | Whether the panel shows; closing asks the consumer |
| `title`, `description`, `icon` | The transition: its label, its description ("State Transition Step" by default), its type's icon |
| `groups` | Its rows in groups: a transition's steps (Before, During, After), or a concept's facts |
| `selectedFileId`, `onFileSelect`, `disableItemClick` | Selecting a row: the consumer decides what it opens |
| `headerContent` | Optional content rendered above the grouped rows |

Hook contract: `useInspectorSheet.d.ts`. Mock: `useInspectorSheet.mock.ts`.
