import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DayDivider, MessageGroup } from "@/components/agent/message-group";
import { MessageBubble } from "@/components/agent/message-bubble";

describe("MessageGroup", () => {
  it("renders the author header once for a same-author burst", () => {
    render(
      <MessageGroup>
        <MessageBubble role="assistant" author="claude" timestamp="09:22">
          One
        </MessageBubble>
        <MessageBubble role="assistant" author="claude" timestamp="09:22">
          Two
        </MessageBubble>
        <MessageBubble role="assistant" author="claude" timestamp="09:22">
          Three
        </MessageBubble>
      </MessageGroup>,
    );
    // The header (author label) survives only on the first bubble.
    expect(screen.getAllByText("claude")).toHaveLength(1);
    // Every body still renders.
    expect(screen.getByText("One")).toBeInTheDocument();
    expect(screen.getByText("Two")).toBeInTheDocument();
    expect(screen.getByText("Three")).toBeInTheDocument();
  });

  it("keeps the header on a lone bubble", () => {
    render(
      <MessageGroup>
        <MessageBubble role="assistant" author="claude" timestamp="09:22">
          Only
        </MessageBubble>
      </MessageGroup>,
    );
    expect(screen.getByText("claude")).toBeInTheDocument();
  });
});

describe("DayDivider", () => {
  it("renders a labelled separator", () => {
    render(<DayDivider label="Today" />);
    const separator = screen.getByRole("separator", { name: "Today" });
    expect(separator).toBeInTheDocument();
    expect(screen.getByText("Today")).toBeInTheDocument();
  });
});
