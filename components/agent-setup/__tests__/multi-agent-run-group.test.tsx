import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  MultiAgentRunGroup,
  type ChildRun,
} from "@/components/agent-setup/multi-agent-run-group";

const CHILDREN: ChildRun[] = [
  { id: "c1", agent: "Planner", state: "done" },
  { id: "c2", agent: "Writer", state: "failed" },
];

describe("MultiAgentRunGroup recovery", () => {
  it("retries a failed child run", () => {
    const onRetryChild = vi.fn();
    render(
      <MultiAgentRunGroup
        id="run_1"
        title="Docs pipeline"
        state="running"
        childRuns={CHILDREN}
        onRetryChild={onRetryChild}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetryChild).toHaveBeenCalledWith("c2");
  });

  it("resolves a blocker", () => {
    const onResolveBlocker = vi.fn();
    render(
      <MultiAgentRunGroup
        id="run_1"
        title="Docs pipeline"
        state="waiting-user"
        childRuns={CHILDREN}
        blockers={["Waiting on human approval"]}
        onResolveBlocker={onResolveBlocker}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Resolve" }));
    expect(onResolveBlocker).toHaveBeenCalledWith("Waiting on human approval");
  });

  it("renders no retry on a healthy child and no resolve without a handler", () => {
    render(
      <MultiAgentRunGroup
        id="run_1"
        title="Docs pipeline"
        state="running"
        childRuns={[{ id: "c1", agent: "Planner", state: "done" }]}
        blockers={["Waiting on human approval"]}
      />,
    );
    expect(screen.queryByRole("button", { name: "Retry" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Resolve" })).not.toBeInTheDocument();
  });
});
