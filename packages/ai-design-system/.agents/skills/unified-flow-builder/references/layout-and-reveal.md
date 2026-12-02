# Layout and Reveal

## How the ontology is laid out (generator)

`to-uds-mocks.ts` lays out the ontology level; the workflow and pack levels are Waypoint's own canvases (`workflowJsonToCanvasGraph`, `packCatalogEntryToCanvasGraph`), drawn with nothing added.

- **Groups.** A type implementing a role interface goes in that role's group (`ROLE_GROUP`: Actors, Capabilities, Workflows, Events, Policies, and so on). The business's own types go in `objects-<depth>`.
- **Columns from links (`columns()`).** A type's depth is one more than the deepest type it references through a one-to-many link (the "one" side is the parent, the "many" side, holding the foreign key, is the child). A many-to-many partner without a depth goes one column right of the partner that has one. So **the referenced type is always left of the referencing type**.
- **`columnOf()`** turns a group into a column; the nodes are positioned column by column, groups stacked in each.
- **Edges.** A link is an edge from the parent's card (`<row>:out`) to the child's foreign-key row (`<row>:in`). Associations are plain edges shown only on selection (`data.onSelection`).

## How ‹ › reveal (template)

`UnifiedFlowBuilder.tsx`:

- `cardIndex` maps every card and row to its card; `cardSteps` turns edges into steps from card to card.
- `oneStep(..., "downstream")` is every card an edge leaves this card (or row) for; `"upstream"` is every card that has an edge into it.
- The first view (`startAt`, the business) shows the start card and `oneStep` downstream of it. `revealPath` adds the shortest chain to any card the viewer goes to.

So › follows edge direction, and the screen direction of what it reveals is decided by the columns alone. **Edge direction and column order must agree,** or › opens to the left.

## Checking a layout without a browser

Read the generated mocks and print each group's position and each edge's direction:

```bash
node -e "
const src=require('fs').readFileSync('UnifiedFlowBuilder.mocks.ts','utf8');
const grab=(n)=>{const i=src.indexOf('export const '+n);const s=src.indexOf('= ',i)+2;let d=0,j=s;for(;j<src.length;j++){const c=src[j];if(c=='{'||c=='[')d++;else if(c=='}'||c==']'){d--;if(d==0)break;}}return JSON.parse(src.slice(s,j+1));};
const o=grab('mockOntology');const x=Object.fromEntries(o.nodes.map(n=>[n.id,n.position.x]));
for(const e of o.edges) if(x[e.source]>x[e.target]) console.log('RIGHT TO LEFT', e.source, e.sourceHandle, '->', e.target, e.targetHandle);
"
```

Any output line is a card whose › will open to the left. Also print the first view (the start card plus its downstream cards) and their x positions: wide gaps between them mean the cards are pinned to columns that are empty in that view.
