# Patterns

## Adding a concept to the twin

1. **Find the closest existing concept** and how the generator handles it: its role (`ROLE`, `ROLE_GROUP`), its place (`typePlace`, `placeOf`, `ontologyPlaces`), its card and rows (`ontologyLevel`), its inspection.
2. **Decide which of these the concept is:**
   - a business object with links: let `columns()` place it;
   - a role (an interface the business's types implement): a group in `ROLE_GROUP`, placed so that its links still run left to right;
   - a property of something already shown: a row or a mark, not a card.
3. **Model the data in the fixture** (`source/business/`) the way a business would author it, then regenerate. The twin never shows a fact the fixture does not compile.
4. **Check the first view, the edge directions and the stories** (change checklist).

## Splitting one type across groups

When one type's instances belong in different groups (goals by level):
- the type's own card, with its properties and actions, stays in one group;
- each other group gets a card holding only that group's instances (`${apiName}@${group}`);
- every place that names an instance (`instancePlace`, the inspector's targets, `placeOf`) resolves to the instance's group, not the type's.

## Marks

- A mark states a fact about a card or row: live, change, gap, decided, value area.
- Its label is the fact in words (screen readers read it; colour is never the only signal).
- A new mark kind changes `GroupNode` (the DS layer) and needs approval before it is added.

## Ordering inside a band

A fixed reading order (for example EBM's Vision → Mission → goals → hypotheses → experiments) is acceptable only where it agrees with the links: each group references the one to its left. A group the others reference (metrics, which targets, criteria and limits point at) goes **before** them, not at the end.

## Stories

- Chapters live in `UnifiedFlowBuilder.stories.tsx`; every check is a `Behavior: …` story with a `play` function.
- A check names what the customer sees (a group, a card's text, a mark's label) and its intent in the story's comment.
- A check of left-to-right order compares `getBoundingClientRect().x` of the groups.
- When a layout change moves a type, update the stories that name it so they test the same intent; do not delete a check because it now fails.
