import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ChatPanel } from "./ChatPanel";

const sampleTask = {
  id: "task-1",
  command: "publish",
  title: "Publishing draft",
  status: "running" as const,
};

const sampleApproval = {
  name: "ask_user",
  args: {
    questions: [{ question: "Approve release?", options: ["Approve", "Reject"] }],
  },
};

describe("ChatPanel bottom-docked visibility contracts", () => {
  it("shows TaskQueue without approval card or prompt input when showPromptInput is false", () => {
    const html = renderToStaticMarkup(
      <ChatPanel
        messages={[]}
        showPromptInput={false}
        tasks={[sampleTask]}
        approvalRequest={sampleApproval}
      />
    );

    expect(html).toContain("Publishing draft");
    expect(html).not.toContain(">Approve<");
    expect(html).not.toContain(">Reject<");
  });

  it("shows approval card without prompt input only when showApprovalCard is explicitly true", () => {
    const html = renderToStaticMarkup(
      <ChatPanel
        messages={[]}
        showPromptInput={false}
        showApprovalCard={true}
        tasks={[sampleTask]}
        approvalRequest={sampleApproval}
      />
    );

    expect(html).toContain(">Approve<");
    expect(html).toContain(">Reject<");
    expect(html).not.toContain("Publishing draft");
  });

  it("hides TaskQueue when showTaskQueue is false", () => {
    const html = renderToStaticMarkup(
      <ChatPanel
        messages={[]}
        showPromptInput={false}
        showTaskQueue={false}
        tasks={[sampleTask]}
      />
    );

    expect(html).not.toContain("Publishing draft");
  });
});
