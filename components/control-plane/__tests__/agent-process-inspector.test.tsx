import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AgentProcessInspector } from "@/components/control-plane/agent-process-inspector";

const baseProps = {
  pid: "48213",
  agent: { name: "Refactor agent", model: "claude-opus" },
  status: "error" as const,
  stack: [{ id: "f1", label: "bash", kind: "tool:bash", status: "error" as const }],
};

describe("AgentProcessInspector recovery", () => {
  it("fires restart and escalate from the header", () => {
    const onRestart = vi.fn();
    const onEscalate = vi.fn();
    render(
      <AgentProcessInspector {...baseProps} onRestart={onRestart} onEscalate={onEscalate} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Restart" }));
    fireEvent.click(screen.getByRole("button", { name: "Escalate" }));
    expect(onRestart).toHaveBeenCalledTimes(1);
    expect(onEscalate).toHaveBeenCalledTimes(1);
  });

  it("requires two clicks to kill the process", () => {
    const onKill = vi.fn();
    render(<AgentProcessInspector {...baseProps} onKill={onKill} />);
    fireEvent.click(screen.getByRole("button", { name: "Kill" }));
    expect(onKill).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Confirm kill?" }));
    expect(onKill).toHaveBeenCalledTimes(1);
  });

  it("renders no action row when no handlers are provided", () => {
    render(<AgentProcessInspector {...baseProps} />);
    expect(screen.queryByRole("button", { name: "Restart" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Escalate" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Kill" })).not.toBeInTheDocument();
  });
});
