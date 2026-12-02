# Anti-patterns

Each one happened. Symptom, cause, fix.

## 1. Pinning groups to a hand-written column order

**Symptom.** In `WithStateManagement`, Metrics sits about 3,100px right of the business, across empty columns. Clicking › on Metric opens its downstream cards (goal targets, success criteria, input limits) to its **left**.

**Cause.** `columnOf()` was given a fixed list for the EBM groups:

```ts
// ❌ overrides the link-derived columns
if (EBM_COLUMNS.includes(groupId)) return EBM_COLUMNS.indexOf(groupId);
```

The list put Metrics last (column 8), but targets, criteria and limits reference a metric, so the edges run from Metrics to columns 5–7: right to left. The business (column 1) leads to Metrics, so the first view shows the two far apart, with the columns between them empty.

**Fix (as applied).** `columns()` now gives each EBM group the column its links imply (`ebm` in its result): a type sits one column right of every type it references, and a goal spans its three level columns. Metrics landed next to the business and left of targets, hypotheses and experiments; `Behavior: EBM Foundation` checks it. After any such change, run the edge-direction check: no edge may run right to left.

**Lesson.** A reading order from a brief is a requirement on the result, not a layout algorithm. Check it against the links before building, and flag a conflict.

## 2. Editing the mocks by hand

**Symptom.** The next `generate.sh` run silently undoes the change.

**Fix.** Change the fixture or `to-uds-mocks.ts`, rebuild the CLI, regenerate.

## 3. Inventing data to fill a group

**Symptom.** The twin shows a value, a metric or an experiment result that no compiled file holds.

**Fix.** Show it as missing (a `live` mark, "No live data", "EBM foundation: experiments can't be inspected yet"), or add it to the fixture where a business would author it.

## 4. A new component instead of a mark or a card

**Symptom.** A bespoke panel or badge appears for one concept.

**Fix.** Use a group, a card, a row or a mark. A new mark kind is a `GroupNode` change and needs DS approval.

## 5. Moving a type and leaving stories behind

**Symptom.** Behaviour stories fail on ids such as `group-node-objects-2`, or pass while no longer testing what they say.

**Fix.** Update each story that names the moved type so it keeps its intent, and add a check for the new layout.

## 6. Judging a layout with everything shown

**Symptom.** The layout looks right with every card shown but is wrong in the first view, which shows only the business and one step from it.

**Fix.** Check the first view (`startAt` set) as well as the full view (`startAt: undefined`).
