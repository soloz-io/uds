import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AIConversation } from "./AIConversation";

describe("AIConversation unread anchor", () => {
  it("renders unread separator before firstUnreadMessageId and preserves message anchor attributes", () => {
    const html = renderToStaticMarkup(
      <AIConversation
        sessionId="sess-1"
        historyLoaded={true}
        firstUnreadMessageId="m2"
        unreadCount={2}
        messages={[
          { id: "m1", type: "ai", role: "orchestrator", content: "First reply" },
          { id: "m2", type: "ai", role: "orchestrator", content: "Second unread reply" },
          { id: "m3", type: "human", role: "user", content: "Follow up" },
        ]}
      />
    );

    expect(html).toContain('data-testid="unread-separator"');
    expect(html).toContain('data-unread-anchor="true"');
    expect(html).toContain('data-message-id="m2"');
    expect(html).toContain('data-last-message-id="m2"');
    expect(html.indexOf('data-message-id="m1"')).toBeLessThan(html.indexOf('data-testid="unread-separator"'));
    expect(html.indexOf('data-testid="unread-separator"')).toBeLessThan(html.indexOf('data-message-id="m2"'));
    // Unread sessions start with initial={false} so the scroll-to-bottom button renders with count.
    expect(html).toContain('data-testid="conversation-scroll-button"');
    expect(html).toContain('data-testid="unread-count-badge"');
    expect(html).toContain(">2<");
  });

  it("breaks consecutive orchestrator groups at the unread boundary", () => {
    const html = renderToStaticMarkup(
      <AIConversation
        sessionId="sess-1"
        historyLoaded={true}
        firstUnreadMessageId="m2"
        unreadCount={1}
        messages={[
          { id: "m1", type: "ai", role: "orchestrator", content: "Step 1", isLoading: true },
          { id: "m2", type: "ai", role: "orchestrator", content: "Step 2", isLoading: true },
        ]}
      />
    );

    expect(html).toContain('data-message-id="m1"');
    expect(html).toContain('data-message-id="m2"');
    expect(html.indexOf('data-message-id="m1"')).toBeLessThan(html.indexOf('data-testid="unread-separator"'));
    expect(html.indexOf('data-testid="unread-separator"')).toBeLessThan(html.indexOf('data-message-id="m2"'));
  });

  it("renders explicit error alert when unreadAnchorError is provided", () => {
    const html = renderToStaticMarkup(
      <AIConversation
        sessionId="sess-1"
        historyLoaded={true}
        unreadAnchorError='Unread anchor cannot be resolved for session "sess-1": read cursor "m0" was not found.'
        messages={[
          { id: "m1", type: "human", role: "user", content: "Hello" },
        ]}
      />
    );

    expect(html).toContain('data-testid="unread-anchor-error"');
    expect(html).toContain("read cursor &quot;m0&quot; was not found.");
    expect(html).not.toContain('data-testid="unread-separator"');
  });

  it("surfaces explicit contract violation when unread tracking is used without sessionId", () => {
    const html = renderToStaticMarkup(
      <AIConversation
        sessionId={null}
        historyLoaded={true}
        firstUnreadMessageId="m1"
        messages={[
          { id: "m1", type: "human", role: "user", content: "Hello" },
        ]}
      />
    );

    expect(html).toContain('data-testid="unread-anchor-error"');
    expect(html).toContain("Session identity (activeSessionId) is required");
  });

  it("does not render unread separator or error when session is caught up", () => {
    const html = renderToStaticMarkup(
      <AIConversation
        sessionId="sess-1"
        historyLoaded={true}
        firstUnreadMessageId={null}
        unreadCount={0}
        messages={[
          { id: "m1", type: "human", role: "user", content: "Hello" },
        ]}
      />
    );

    expect(html).not.toContain('data-testid="unread-separator"');
    expect(html).not.toContain('data-testid="unread-anchor-error"');
  });
});
