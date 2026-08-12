import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MessageBubble } from "@/components/agent/message-bubble";

describe("MessageBubble variants", () => {
  it("defaults an assistant reply to unboxed 15px/1.6 prose", () => {
    // Ratified 2026-07-09: assistant replies read as a document, not a boxed
    // grey bubble. Prose is the default; the box is opt-in via variant.
    render(<MessageBubble role="assistant">Hello world</MessageBubble>);
    const body = screen.getByText("Hello world");
    expect(body).toHaveClass("text-[15px]");
    expect(body).toHaveClass("leading-[1.6]");
    expect(body).not.toHaveClass("rounded-lg");
  });

  it("restores the boxed assistant look with variant='bubble'", () => {
    render(
      <MessageBubble role="assistant" variant="bubble">
        Hello world
      </MessageBubble>,
    );
    const body = screen.getByText("Hello world");
    expect(body).toHaveClass("rounded-lg");
    // A real surface token — never the alpha hover token as a resting fill.
    expect(body).toHaveClass("bg-surface");
    expect(body).not.toHaveClass("bg-surface-hover");
  });

  it("keeps the user bubble boxed by default (non-breaking)", () => {
    render(<MessageBubble role="user">Pulling repo now</MessageBubble>);
    const body = screen.getByText("Pulling repo now");
    expect(body).toHaveClass("rounded-lg");
    expect(body).toHaveClass("bg-surface-muted");
  });

  it("keeps the tool bubble boxed by default", () => {
    render(
      <MessageBubble role="tool" author="git">
        git status
      </MessageBubble>,
    );
    const body = screen.getByText("git status");
    expect(body).toHaveClass("rounded-lg");
  });
});

describe("MessageBubble header suppression", () => {
  it("renders the author/timestamp header by default", () => {
    render(
      <MessageBubble role="assistant" author="claude" timestamp="09:22">
        Hi
      </MessageBubble>,
    );
    expect(screen.getByText("claude")).toBeInTheDocument();
    expect(screen.getByText("09:22")).toBeInTheDocument();
  });

  it("suppresses the header when hideHeader is set (grouped follow-up)", () => {
    render(
      <MessageBubble
        role="assistant"
        author="claude"
        timestamp="09:22"
        hideHeader
      >
        Hi
      </MessageBubble>,
    );
    expect(screen.queryByText("claude")).not.toBeInTheDocument();
    expect(screen.queryByText("09:22")).not.toBeInTheDocument();
    // The body still renders — only the header row is dropped.
    expect(screen.getByText("Hi")).toBeInTheDocument();
  });
});
