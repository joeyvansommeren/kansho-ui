import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StepStatusRow } from "@/components/agent/step-status-row";

describe("StepStatusRow", () => {
  it("renders pending index instead of icon when provided", () => {
    render(<StepStatusRow title="Queue" status="pending" index={2} />);
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("shows formatted duration and description", () => {
    render(
      <StepStatusRow
        title="Execute tests"
        status="success"
        durationMs={125_000}
        description="Running full suite"
      />,
    );

    expect(screen.getByText(/2m 5s/)).toBeInTheDocument();
    expect(screen.getByText("Running full suite")).toBeInTheDocument();
  });

  it("renders the braille spinner for running (no spinning svg)", () => {
    const { container } = render(<StepStatusRow title="Thinking" status="running" />);
    // Running now routes through the kit's <Spinner> (BrailleLoader): no
    // animate-spin svg, and a braille frame character is present.
    expect(container.querySelector(".animate-spin")).toBeNull();
    expect(container.textContent).toMatch(/[⠀-⣿]/);
  });
});
