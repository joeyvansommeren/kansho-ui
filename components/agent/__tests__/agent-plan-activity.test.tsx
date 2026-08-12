import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  AgentPlanActivity,
  type PlanActivityStep,
} from "@/components/agent/agent-plan-activity";

const ACTIVITY: PlanActivityStep[] = [
  { id: "read", label: "Read", path: "/docs/x", status: "success", durationMs: 1200, meta: "1,420 words" },
  { id: "run", label: "Set visibility alert", status: "running" },
  { id: "post", label: "Post summary", status: "pending", action: { label: "Post to Slack", onClick: vi.fn() } },
];

function renderFull(overrides = {}) {
  return render(
    <AgentPlanActivity
      planTitle="Blog post update"
      triggered
      onViewPlan={() => {}}
      currentStep="Set visibility alert"
      stepIndex={4}
      stepTotal={6}
      elapsedMs={139000}
      activity={ACTIVITY}
      {...overrides}
    />,
  );
}

describe("AgentPlanActivity", () => {
  it("renders the plan header, triggered chip, and running step", () => {
    renderFull();
    expect(screen.getByText("Blog post update")).toBeInTheDocument();
    expect(screen.getByText("Agent Triggered")).toBeInTheDocument();
    expect(screen.getByText("Steps 4 of 6")).toBeInTheDocument();
    expect(screen.getByText("2m 19s")).toBeInTheDocument();
  });

  it("renders activity rows with path, meta, and duration", () => {
    renderFull();
    expect(screen.getByText("/docs/x")).toBeInTheDocument();
    expect(screen.getByText("1,420 words")).toBeInTheDocument();
    expect(screen.getByText("1.2s")).toBeInTheDocument();
  });

  it("collapses and expands the activity log", () => {
    renderFull();
    expect(screen.getByText("/docs/x")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /activity/i }));
    expect(screen.queryByText("/docs/x")).not.toBeInTheDocument();
  });

  it("respects defaultActivityOpen=false", () => {
    renderFull({ defaultActivityOpen: false });
    expect(screen.queryByText("/docs/x")).not.toBeInTheDocument();
  });

  it("fires a step action handler", () => {
    const onClick = vi.fn();
    renderFull({
      activity: [{ id: "p", label: "Post summary", status: "pending", action: { label: "Post to Slack", onClick } }],
    });
    fireEvent.click(screen.getByRole("button", { name: "Post to Slack" }));
    expect(onClick).toHaveBeenCalled();
  });

  it("shows the update note and hides it via the toggle", () => {
    renderFull({
      update: { lead: "Done, I updated the title.", change: "Changed Best to Top", onRevert: vi.fn() },
    });
    expect(screen.getByText("Updated Agent Plan")).toBeInTheDocument();
    expect(screen.getByText("Changed Best to Top")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /hide updates/i }));
    expect(screen.queryByText("Changed Best to Top")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /show updates/i })).toBeInTheDocument();
  });

  it("fires the revert handler", () => {
    const onRevert = vi.fn();
    renderFull({ update: { lead: "x", change: "y", onRevert } });
    fireEvent.click(screen.getByRole("button", { name: /revert change/i }));
    expect(onRevert).toHaveBeenCalled();
  });

  it("renders an inline connection card", () => {
    renderFull({
      connections: [
        { id: "slack", app: "Profound", tool: "Slack", onApprove: () => {}, onDeny: () => {} },
      ],
    });
    expect(
      screen.getByText("Profound wants to connect to Slack"),
    ).toBeInTheDocument();
  });
});
