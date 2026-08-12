import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  AgentSessionsSidebar,
  type SessionGroup,
} from "@/components/workspace/agent-sessions-sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { AgentSession } from "@/components/workspace/workspace-types";

const FLAT: AgentSession[] = [
  { id: "a1", title: "Alpha task", workspace: "proj-a" },
  { id: "b1", title: "Beta task", workspace: "proj-b" },
];

const GROUPS: SessionGroup[] = [
  {
    id: "ga",
    project: { name: "Platform API" },
    branch: "feat/usage-billing",
    sessions: [{ id: "a1", title: "Alpha task", workspace: "proj-a" }],
  },
  {
    id: "gb",
    project: { name: "Growth" },
    sessions: [{ id: "b1", title: "Beta task", workspace: "proj-b" }],
  },
];

/** A session that nests (2+ runs) alongside one that does not (single run). */
const NESTED: AgentSession[] = [
  {
    id: "n1",
    title: "Refactor parser",
    workspace: "proj-a",
    runs: [
      { id: "n1-r1", status: "done", time: "5m" },
      { id: "n1-r2", status: "running", time: "now" },
    ],
  },
  {
    id: "n2",
    title: "Single run",
    workspace: "proj-a",
    runs: [{ id: "n2-r1", status: "done" }],
  },
];

function renderSidebar(ui: React.ReactElement) {
  return render(<TooltipProvider>{ui}</TooltipProvider>);
}

describe("AgentSessionsSidebar", () => {
  it("names the session search field", () => {
    renderSidebar(<AgentSessionsSidebar sessions={FLAT} />);
    expect(screen.getByRole("textbox", { name: "Search sessions" })).toBeInTheDocument();
  });

  it("omits New session in either layout when onNewSession is absent", () => {
    const { rerender } = renderSidebar(
      <AgentSessionsSidebar sessions={FLAT} />,
    );
    expect(
      screen.queryByRole("button", { name: "New session" }),
    ).not.toBeInTheDocument();

    rerender(
      <TooltipProvider>
        <AgentSessionsSidebar sessions={FLAT} collapsed />
      </TooltipProvider>,
    );
    expect(
      screen.queryByRole("button", { name: "New session" }),
    ).not.toBeInTheDocument();
  });

  it("renders a flat session list when no groups are given (non-breaking)", () => {
    renderSidebar(<AgentSessionsSidebar sessions={FLAT} />);
    expect(screen.getByText("Alpha task")).toBeInTheDocument();
    expect(screen.getByText("Beta task")).toBeInTheDocument();
    // No project headers in the flat layout.
    expect(screen.queryByText("Platform API")).not.toBeInTheDocument();
  });

  it("renders project headers, branch sub-rows, and grouped sessions", () => {
    renderSidebar(<AgentSessionsSidebar sessions={FLAT} groups={GROUPS} />);
    expect(screen.getByText("Platform API")).toBeInTheDocument();
    expect(screen.getByText("Growth")).toBeInTheDocument();
    expect(screen.getByText("feat/usage-billing")).toBeInTheDocument();
    expect(screen.getByText("Alpha task")).toBeInTheDocument();
    expect(screen.getByText("Beta task")).toBeInTheDocument();
  });

  it("filters grouped sessions by search and hides emptied groups", () => {
    renderSidebar(<AgentSessionsSidebar sessions={FLAT} groups={GROUPS} />);
    fireEvent.change(screen.getByPlaceholderText("Search sessions"), {
      target: { value: "Alpha" },
    });
    expect(screen.getByText("Alpha task")).toBeInTheDocument();
    expect(screen.queryByText("Beta task")).not.toBeInTheDocument();
    // The Growth group has no match left, so its header is hidden too.
    expect(screen.queryByText("Growth")).not.toBeInTheDocument();
    expect(screen.getByText("Platform API")).toBeInTheDocument();
  });

  it("renders an icon-only rail when collapsed", () => {
    renderSidebar(
      <AgentSessionsSidebar sessions={FLAT} collapsed onNewSession={() => {}} />,
    );
    // The new-session affordance is an icon button; session rows are not rendered.
    expect(
      screen.getByRole("button", { name: "New session" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Alpha task")).not.toBeInTheDocument();
  });

  it("shows no disclosure chevron when sessions carry no runs (non-breaking)", () => {
    renderSidebar(<AgentSessionsSidebar sessions={FLAT} />);
    expect(
      screen.queryByRole("button", { name: /runs for/i }),
    ).not.toBeInTheDocument();
  });

  it("shows a chevron only for sessions with 2+ runs, not single-run ones", () => {
    renderSidebar(<AgentSessionsSidebar sessions={NESTED} />);
    expect(
      screen.getByRole("button", { name: /runs for Refactor parser/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /runs for Single run/i }),
    ).not.toBeInTheDocument();
  });

  it("hides run rows until expanded, then reveals them with ordinal labels", () => {
    renderSidebar(<AgentSessionsSidebar sessions={NESTED} />);
    expect(screen.queryByText("Run 1")).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /runs for Refactor parser/i }),
    );
    expect(screen.getByText("Run 1")).toBeInTheDocument();
    expect(screen.getByText("Run 2")).toBeInTheDocument();
  });

  it("collapses again on a second chevron click and fires onToggleExpand both ways", () => {
    const onToggleExpand = vi.fn();
    renderSidebar(
      <AgentSessionsSidebar sessions={NESTED} onToggleExpand={onToggleExpand} />,
    );
    const chevron = screen.getByRole("button", {
      name: /runs for Refactor parser/i,
    });
    fireEvent.click(chevron);
    expect(screen.getByText("Run 1")).toBeInTheDocument();
    expect(onToggleExpand).toHaveBeenLastCalledWith("n1", true);

    fireEvent.click(chevron);
    expect(screen.queryByText("Run 1")).not.toBeInTheDocument();
    expect(onToggleExpand).toHaveBeenLastCalledWith("n1", false);
  });

  it("respects controlled expandedIds and does not self-toggle", () => {
    const onToggleExpand = vi.fn();
    const { rerender } = renderSidebar(
      <AgentSessionsSidebar
        sessions={NESTED}
        expandedIds={[]}
        onToggleExpand={onToggleExpand}
      />,
    );
    // Controlled and collapsed: clicking the chevron must NOT reveal runs itself.
    fireEvent.click(
      screen.getByRole("button", { name: /runs for Refactor parser/i }),
    );
    expect(screen.queryByText("Run 1")).not.toBeInTheDocument();
    expect(onToggleExpand).toHaveBeenCalledWith("n1", true);

    // Parent drives the open state via the prop.
    rerender(
      <TooltipProvider>
        <AgentSessionsSidebar
          sessions={NESTED}
          expandedIds={["n1"]}
          onToggleExpand={onToggleExpand}
        />
      </TooltipProvider>,
    );
    expect(screen.getByText("Run 1")).toBeInTheDocument();
  });

  it("marks only the selected run row as pressed via selectedRunId", () => {
    renderSidebar(
      <AgentSessionsSidebar
        sessions={NESTED}
        defaultExpandedIds={["n1"]}
        selectedRunId="n1-r2"
        onSelectRun={() => {}}
      />,
    );
    expect(screen.getByText("Run 2").closest("button")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText("Run 1").closest("button")).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("renders an explicit run.label instead of the ordinal when supplied", () => {
    const labelled: AgentSession[] = [
      {
        id: "L1",
        title: "Labelled runs",
        workspace: "proj",
        runs: [
          { id: "L1-r1", label: "Baseline", status: "done" },
          { id: "L1-r2", label: "Retry with --verbose", status: "running" },
        ],
      },
    ];
    renderSidebar(
      <AgentSessionsSidebar sessions={labelled} defaultExpandedIds={["L1"]} />,
    );
    expect(screen.getByText("Baseline")).toBeInTheDocument();
    expect(screen.getByText("Retry with --verbose")).toBeInTheDocument();
    expect(screen.queryByText("Run 1")).not.toBeInTheDocument();
  });

  it("nests runs inside a grouped layout, gated per group", () => {
    const nestedGroups: SessionGroup[] = [
      {
        id: "gx",
        project: { name: "Has nesting" },
        sessions: NESTED, // n1 has 2 runs, n2 has 1
      },
      {
        id: "gy",
        project: { name: "No nesting" },
        sessions: [{ id: "y1", title: "Plain", workspace: "proj-y" }],
      },
    ];
    renderSidebar(
      <AgentSessionsSidebar sessions={[]} groups={nestedGroups} />,
    );
    // The 2-run session in the nesting group gets a chevron...
    expect(
      screen.getByRole("button", { name: /runs for Refactor parser/i }),
    ).toBeInTheDocument();
    // ...its single-run sibling does not...
    expect(
      screen.queryByRole("button", { name: /runs for Single run/i }),
    ).not.toBeInTheDocument();
    // ...and the no-nesting group has no chevron at all.
    expect(
      screen.queryByRole("button", { name: /runs for Plain/i }),
    ).not.toBeInTheDocument();
  });

  it("renders runs initially when defaultExpandedIds includes the session", () => {
    renderSidebar(
      <AgentSessionsSidebar sessions={NESTED} defaultExpandedIds={["n1"]} />,
    );
    expect(screen.getByText("Run 1")).toBeInTheDocument();
  });

  it("fires onSelectRun with the parent session and run when a run row is clicked", () => {
    const onSelectRun = vi.fn();
    renderSidebar(
      <AgentSessionsSidebar
        sessions={NESTED}
        defaultExpandedIds={["n1"]}
        onSelectRun={onSelectRun}
      />,
    );
    fireEvent.click(screen.getByText("Run 2"));
    expect(onSelectRun).toHaveBeenCalledTimes(1);
    expect(onSelectRun.mock.calls[0][0]).toMatchObject({ id: "n1" });
    expect(onSelectRun.mock.calls[0][1]).toMatchObject({ id: "n1-r2" });
  });

  it("selects the session (not expand) when its title is clicked", () => {
    const onSelect = vi.fn();
    renderSidebar(
      <AgentSessionsSidebar sessions={NESTED} onSelect={onSelect} />,
    );
    fireEvent.click(screen.getByText("Refactor parser"));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0]).toMatchObject({ id: "n1" });
    // Clicking the title must not expand the runs.
    expect(screen.queryByText("Run 1")).not.toBeInTheDocument();
  });
});
