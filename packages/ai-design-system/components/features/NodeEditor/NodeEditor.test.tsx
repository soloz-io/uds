import { describe, expect, it } from "vitest";
import { compactGroupLayout } from "./NodeEditor";
import type { WorkflowNode } from "@/components/blocks/WorkflowCanvas";

const makeGroup = (id: string, x: number, y: number, focusedCardId?: string): WorkflowNode => ({
  id,
  type: "cardGroup",
  position: { x, y },
  data: {
    type: "cardGroup",
    title: id,
    focusedCardId,
    cards: [
      {
        id: `${id}-card`,
        title: `${id} card`,
        sections: [
          {
            id: "props",
            label: "Properties",
            rows: [
              { id: "r1", label: "id" },
              { id: "r2", label: "name" },
            ],
          },
        ],
      },
    ],
  } as WorkflowNode["data"],
});

describe("compactGroupLayout", () => {
  it("closes empty columns, caps column step at 384, and lifts revealed groups over hidden rows", () => {
    const hiddenTop = makeGroup("g-hidden", 0, 0);
    const col0Bottom = makeGroup("g-bottom", 0, 560);
    const col1Hidden = makeGroup("g-mid", 448, 0);
    const col2Right = makeGroup("g-right", 896, 0);

    const groupNodes = [hiddenTop, col0Bottom, col1Hidden, col2Right];
    const viewNodes = [
      { ...col0Bottom, position: { ...col0Bottom.position } },
      { ...col2Right, position: { ...col2Right.position } },
    ];

    compactGroupLayout(groupNodes, viewNodes, new Set(["g-bottom|g-bottom-card", "g-right|g-right-card"]));

    expect(viewNodes[0]!.position).toEqual({ x: 0, y: 0 });
    expect(viewNodes[1]!.position).toEqual({ x: 384, y: 0 });
  });

  it("stacks multiple visible groups in the same column with a 32px gap", () => {
    const top = makeGroup("g-top", 0, 120, "");
    const bottom = makeGroup("g-bottom", 0, 720, "");

    const groupNodes = [makeGroup("g-hidden", 0, 0), top, bottom];
    const viewNodes = [
      { ...top, position: { ...top.position } },
      { ...bottom, position: { ...bottom.position } },
    ];

    compactGroupLayout(groupNodes, viewNodes, new Set(["g-top|g-top-card", "g-bottom|g-bottom-card"]));

    expect(viewNodes[0]!.position).toEqual({ x: 0, y: 0 });
    // base header (48) + single unfocused card (56) + COMPACT_ROW_GAP (32) = 136
    expect(viewNodes[1]!.position).toEqual({ x: 0, y: 136 });
  });
});
