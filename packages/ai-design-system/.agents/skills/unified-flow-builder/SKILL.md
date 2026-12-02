---
name: unified-flow-builder
description: Guide for changing the UnifiedFlowBuilder template (the business as a read-only digital twin) and the generator that produces its mocks. Use before adding or moving a group, card, row, mark or edge on the ontology canvas; changing how cards are laid out or revealed (‹ ›); adding a concept to the twin (for example EBM's goals, metrics and experiments); changing its stories or behaviour checks; or regenerating its mocks. Essential for keeping the canvas reading left to right along its links.
---

# UnifiedFlowBuilder

The business as a live digital twin, read-only. One canvas draws every level (the business ontology, a workflow's lifecycle, an agent pack), one inspector shows the selection or the gaps, and the agent chat is where every change is proposed and approved. It is built only from the `NodeEditor`, `InspectorSheet` and `ChatPanel` features (`components/templates/UnifiedFlowBuilder/README.md`).

## References

- **[Layout and Reveal](./references/layout-and-reveal.md)**: how columns are derived from links, how ‹ › reveal, and why direction must agree with position
- **[Patterns](./references/patterns.md)**: how to add a concept, a mark, a group or a story the way the twin already does it
- **[Anti-patterns](./references/anti-patterns.md)**: mistakes already made, with the symptom, the cause and the fix
- **[Change Checklist](./references/change-checklist.md)**: what to verify before calling a twin change done

---

## Where things live

| What | Where | Owned by |
|---|---|---|
| The template | `components/templates/UnifiedFlowBuilder/UnifiedFlowBuilder.tsx` | Design system |
| Group, card, row and mark rendering | `components/composites/GroupNode/GroupNode.tsx` | Design system (DS layer: changes need approval) |
| Canvas, selection, ‹ › | `components/features/NodeEditor` | Design system |
| The mocks | `UnifiedFlowBuilder.mocks.ts`, **generated, never edited by hand** | Generator |
| The generator (ontology layout, cards, marks, inspections) | `waypoint/packages/authoring-sdk/tests/fixtures/digital-twin/to-uds-mocks.ts` | Waypoint |
| The fixture business (Northbean Coffee) | `.../digital-twin/source/` | Waypoint |
| Regeneration | `.../digital-twin/generate.sh` (after `node scripts/build-cli.mjs` in authoring-sdk) | Waypoint |
| Stories and checks | `UnifiedFlowBuilder.stories.tsx` (chapters), `UnifiedFlowBuilder.behaviors.stories.tsx` (play checks) | Design system |

## Principles

1. **The canvas reads left to right along its links.** What a card references sits to its left. What references it sits to its right. › ("what it leads to") always opens to the right, and ‹ to the left. A position that contradicts a link's direction is a bug, however neat the order looks.
2. **Every fact comes from the compiled business.** The graph, the business definition and `query --changes` are the only sources. A fact the compile does not hold is shown as missing, never invented.
3. **Read-only.** The only controls that change anything are approve and reject on the agent's approval request in the chat.
4. **The design system's language, not new components.** Groups, cards, rows and marks. A new concept is a group, a card or a mark; a new mark kind is a DS change and needs approval.
5. **Mirror the reference implementation.** Before adding or moving anything, find the code that places, reveals or marks the closest existing concept, cite it, and extend it. Never replace a derived rule with a hand-written one.
6. **The first view is the business and one step from it.** The rest is revealed on demand. Any layout change is judged in that view first, because that is what the customer sees.

## Critical rules

- **Never pin a group's column by hand** when its cards have links. Columns come from `columns()` (link depth) in the generator. If a brief gives a reading order (for example "Vision → Mission → goals → hypotheses → experiments"), check that the order agrees with the links' direction. Where it does not, follow the links and say so.
- **Check every edge's direction after a layout change.** For each edge, the source column is less than the target column. An edge running right to left means › will open to the left.
- **Never edit `UnifiedFlowBuilder.mocks.ts`.** Change the fixture or the generator, rebuild the CLI, run `generate.sh`.
- **Stories pin group and card ids** (`group-node-objects-2`, `group-card-com.northbean.goal`). After moving a type, update every story that names it, and keep each check's intent.
- **Flag a conflict between the brief and these principles before building.** Do not resolve it silently in either direction.
