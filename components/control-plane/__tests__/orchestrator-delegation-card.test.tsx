import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  OrchestratorDelegationCard,
  type DelegationStep,
} from "@/components/control-plane/orchestrator-delegation-card";

const STEPS: DelegationStep[] = [
  { id: "s1", receiver: "search", instruction: "Find the file", status: "success" },
  { id: "s2", receiver: "editor", instruction: "Apply the patch", status: "error" },
];

const baseProps = {
  id: "deleg_1",
  orchestrator: { name: "Lead" },
  plan: "Fix the failing test",
  steps: STEPS,
};

describe("OrchestratorDelegationCard recovery", () => {
  it("retries an errored step", () => {
    const onRetryStep = vi.fn();
    render(<OrchestratorDelegationCard {...baseProps} onRetryStep={onRetryStep} />);
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetryStep).toHaveBeenCalledWith("s2");
  });

  it("does not offer retry on settled steps or without a handler", () => {
    render(<OrchestratorDelegationCard {...baseProps} />);
    expect(screen.queryByRole("button", { name: "Retry" })).not.toBeInTheDocument();
  });
});
