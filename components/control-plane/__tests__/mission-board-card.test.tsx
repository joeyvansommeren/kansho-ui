import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  MissionBoardCard,
  type MissionBoardCardData,
} from "@/components/control-plane/mission-board-card";

// AssigneeStack avatars render tooltips, which need a provider ancestor.
function renderCard(ui: React.ReactElement) {
  return render(<TooltipProvider>{ui}</TooltipProvider>);
}

const base: MissionBoardCardData = {
  id: "M-1",
  title: "Compact audit log payloads",
  objective: "Aggregate payloads into hourly chunks.",
  status: "running",
  priority: "high",
  branch: "audit/m-1",
  agent: { name: "Plan & dispatch", model: "opus" },
  assignees: [{ initials: "AE" }],
  progress: { done: 2, total: 5 },
  updatedAt: "2m ago",
  tags: [
    { label: "alpha" },
    { label: "bravo" },
    { label: "charlie" },
    { label: "delta" },
    { label: "echo" },
  ],
};

describe("MissionBoardCard", () => {
  it("compact (default) shows the core set and hides expanded detail", () => {
    renderCard(<MissionBoardCard mission={base} />);
    expect(screen.getByText("Compact audit log payloads")).toBeInTheDocument();
    expect(screen.getByText("M-1")).toBeInTheDocument();
    expect(screen.getByText("2/5")).toBeInTheDocument();

    expect(screen.queryByText("Aggregate payloads into hourly chunks.")).not.toBeInTheDocument();
    expect(screen.queryByText("Plan & dispatch")).not.toBeInTheDocument();
    expect(screen.queryByText("audit/m-1")).not.toBeInTheDocument();
    expect(screen.queryByText(/Updated/)).not.toBeInTheDocument();
  });

  it("expanded restores the full operator layout", () => {
    renderCard(<MissionBoardCard mission={base} density="expanded" />);
    expect(screen.getByText("Aggregate payloads into hourly chunks.")).toBeInTheDocument();
    expect(screen.getByText("Plan & dispatch")).toBeInTheDocument();
    expect(screen.getByText("audit/m-1")).toBeInTheDocument();
    expect(screen.getByText(/Updated/)).toBeInTheDocument();
  });

  it("caps visible tags at 3 with a +n chip in both densities", () => {
    const { rerender } = renderCard(<MissionBoardCard mission={base} density="compact" />);
    expect(screen.getByText("alpha")).toBeInTheDocument();
    expect(screen.getByText("charlie")).toBeInTheDocument();
    expect(screen.queryByText("delta")).not.toBeInTheDocument();
    expect(screen.getByText("+2")).toBeInTheDocument();

    rerender(
      <TooltipProvider>
        <MissionBoardCard mission={base} density="expanded" />
      </TooltipProvider>,
    );
    expect(screen.queryByText("echo")).not.toBeInTheDocument();
    expect(screen.getByText("+2")).toBeInTheDocument();
  });
});
