import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ActivityFeedRow, type ActivityEvent } from "@/components/monitor/activity-feed";

function makeEvent(overrides: Partial<ActivityEvent> = {}): ActivityEvent {
  return {
    id: "evt-1",
    status: "success",
    agent: "planner",
    action: "merged",
    target: "feat/board-frame",
    time: "12s ago",
    ...overrides,
  };
}

describe("ActivityFeedRow", () => {
  it("gives the status dot an accessible label so status is not colour-only", () => {
    render(<ActivityFeedRow event={makeEvent({ status: "error" })} />);
    // "error" maps to the "Failed" label in status-meta.
    expect(screen.getByLabelText("Failed")).toBeInTheDocument();
  });

  it("tints the action and target text with the danger fg when the action failed", () => {
    render(<ActivityFeedRow event={makeEvent({ status: "error" })} />);
    const action = screen.getByText(/merged/);
    expect(action).toHaveClass("text-danger-fg");
    expect(screen.getByText("feat/board-frame")).toHaveClass("text-danger-fg");
  });

  it("does not tint the text for a non-error status", () => {
    render(<ActivityFeedRow event={makeEvent({ status: "success" })} />);
    const action = screen.getByText(/merged/);
    expect(action).toHaveClass("text-secondary");
    expect(action).not.toHaveClass("text-danger-fg");
  });
});
