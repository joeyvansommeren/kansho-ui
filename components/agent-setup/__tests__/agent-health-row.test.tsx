import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  AgentHealthRow,
  type AgentHealthItem,
} from "@/components/agent-setup/agent-health-row";

const failedAgent: AgentHealthItem = {
  id: "a1",
  name: "Indexer",
  model: "claude-haiku",
  state: "failed",
  queueDepth: 0,
  activeTasks: 0,
  contextUsage: 0,
  errorRate: 0,
  reason: "Process exited with code 137",
};

describe("AgentHealthRow unavailable recovery", () => {
  it("shows the failure cause and fires restart / view logs", () => {
    const onRestart = vi.fn();
    const onViewLogs = vi.fn();
    render(
      <AgentHealthRow agent={failedAgent} onRestart={onRestart} onViewLogs={onViewLogs} />,
    );
    expect(screen.getByText("Process exited with code 137")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Restart" }));
    fireEvent.click(screen.getByRole("button", { name: "View logs" }));
    expect(onRestart).toHaveBeenCalledTimes(1);
    expect(onViewLogs).toHaveBeenCalledTimes(1);
  });

  it("falls back to a generic line when no reason is given", () => {
    render(<AgentHealthRow agent={{ ...failedAgent, reason: undefined }} />);
    expect(screen.getByText("Health data unavailable")).toBeInTheDocument();
  });

  it("renders no recovery affordances when handlers are absent", () => {
    render(<AgentHealthRow agent={failedAgent} />);
    expect(screen.queryByRole("button", { name: "Restart" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "View logs" })).not.toBeInTheDocument();
  });
});
