import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SessionOverview } from "@/components/workspace/session-overview";
import type { AgentSession } from "@/components/workspace/workspace-types";

const SESSIONS: AgentSession[] = [
  { id: "one", title: "Audit logs", workspace: "platform" },
];

describe("SessionOverview", () => {
  it("names its search field", () => {
    render(<SessionOverview sessions={SESSIONS} />);
    expect(screen.getByRole("textbox", { name: "Search sessions" })).toBeInTheDocument();
  });

  it("keeps rows static when onSelect is absent", () => {
    render(<SessionOverview sessions={SESSIONS} />);
    expect(screen.getByText("Audit logs")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Audit logs/i }),
    ).not.toBeInTheDocument();
  });

  it("makes rows clickable only when onSelect is supplied", () => {
    const onSelect = vi.fn();
    render(<SessionOverview sessions={SESSIONS} onSelect={onSelect} />);
    fireEvent.click(
      screen.getByRole("button", { name: /Audit logs/i }),
    );
    expect(onSelect).toHaveBeenCalledWith(SESSIONS[0]);
  });

  it("omits creation controls when onNewSession is absent", () => {
    render(<SessionOverview sessions={[]} />);
    expect(screen.queryByRole("button", { name: "New session" })).not.toBeInTheDocument();
  });

  it("wires both creation controls when onNewSession is supplied", () => {
    const onNewSession = vi.fn();
    render(<SessionOverview sessions={[]} onNewSession={onNewSession} />);
    const controls = screen.getAllByRole("button", { name: "New session" });
    expect(controls).toHaveLength(2);
    fireEvent.click(controls[0]);
    fireEvent.click(controls[1]);
    expect(onNewSession).toHaveBeenCalledTimes(2);
  });
});
