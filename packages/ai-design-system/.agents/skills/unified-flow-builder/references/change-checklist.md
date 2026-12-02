# Change Checklist

Before building:
- [ ] The closest existing concept and the code that places, reveals and marks it are named.
- [ ] The brief's order or grouping is checked against the links' direction. Any conflict is flagged and answered before building.
- [ ] A new mark kind or any other `GroupNode` or `NodeEditor` change has DS approval.

After regenerating (`node scripts/build-cli.mjs`, then `generate.sh`):
- [ ] No ontology edge runs right to left (the check in [Layout and Reveal](./layout-and-reveal.md)).
- [ ] The first view: the business and the cards one step from it are near each other, and › on each opens to the right.
- [ ] The full view (`startAt: undefined`): the groups read left to right in the intended order.
- [ ] Every story naming a moved group or card is updated, keeping its intent; a check covers the new layout.
- [ ] `npx tsc --noEmit -p tsconfig.json` and `scripts/validations/*.js` pass in the design system.
- [ ] The mocks were not edited by hand; every shown fact comes from the compiled fixture.

For the release engineer: the Storybook run of `Templates/UnifiedFlowBuilder` (`With State Management` and the `Behavior: …` stories), with the expected result of each check.
