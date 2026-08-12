import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StepIndicator } from "@/components/ui/step-indicator";

const STEPS = [
  { id: "agents", label: "Agents" },
  { id: "project", label: "Project" },
  { id: "done", label: "Done" },
];

describe("StepIndicator", () => {
  it("marks the current step with aria-current and orders states around it", () => {
    render(<StepIndicator steps={STEPS} current="project" />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveAttribute("data-state", "done");
    expect(items[1]).toHaveAttribute("data-state", "current");
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[2]).toHaveAttribute("data-state", "upcoming");
    expect(items[0]).not.toHaveAttribute("aria-current");
  });

  it("renders every label and falls back to the first step for an unknown id", () => {
    render(<StepIndicator steps={STEPS} current="nope" />);
    for (const step of STEPS) expect(screen.getByText(step.label)).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")[0]).toHaveAttribute("data-state", "current");
  });

  it("is labelled as a progress list", () => {
    render(<StepIndicator steps={STEPS} current="agents" aria-label="Setup progress" />);
    expect(screen.getByRole("list", { name: "Setup progress" })).toBeInTheDocument();
  });
});
