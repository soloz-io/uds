# UnifiedFlowBuilder (template)

The business as a live digital twin, read-only. One canvas shows every level: the business ontology, a workflow's lifecycle, an agent pack. Beside it, one inspector shows what is selected, or the gaps when nothing is. The agent chat, opened from the canvas toolbar (and by itself when the agent asks for approval), is where every change is proposed, explained and approved. Built only from the `NodeEditor`, `InspectorSheet` and `ChatPanel` features.

| Behaviour | How |
|---|---|
| The ontology is groups (Actors, Capabilities, Workflows, Events, Policies, Business objects, Knowledge), a card per concept with its rows (properties, actions, instances); directional edges along the operating chain, plain ones for associations | `GroupNode` on `NodeEditor`'s canvas |
| Every card shows its state marks: live, proposed change, gap, decided | `GroupNode` card marks |
| Selecting a row highlights its whole chain; ‹ › steps along it | `NodeEditor` `selection`, `onRowSelect` |
| Selecting a node or row highlights its path and reports the place (`onPlaceChange`); the consumer answers with the inspection | `inspection`, `onPlaceChange` |
| A reference in the inspector goes where it points: object type → action → STS transition → the step's pack DAG, or the pack tool that runs it; an action type is named on the action's row | `inspection.targets` |
| Breadcrumbs cover every level and selection; selecting one goes back to it | the trail |
| The canvas states its data (no live data, proposal, pending release) | `status` |
| Nothing edits: the only buttons that change anything are approve and reject on an approval request the agent raises in the chat | `approvalRequest`, `onApprovalApprove`, `onApprovalReject` |

The consumer compiles the business into laid-out graphs and builds each place's inspection. Proposed changes come as graphs with their rows marked added, changed or removed; approving submits the change set, and the graphs change only when the revision is compiled and released.

Mocks: `UnifiedFlowBuilder.mocks.ts`, generated from the digital-twin fixture by `waypoint/packages/authoring-sdk/tests/fixtures/digital-twin/generate.sh` — never edited by hand. Hook contract: `useUnifiedFlowBuilder.d.ts`. Mock: `useUnifiedFlowBuilder.mock.ts`.
