import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GeneratedFileCard } from "@/components/sandbox/generated-file-card";

describe("GeneratedFileCard recovery", () => {
  it("offers Regenerate on a failed file and fires onRetry", () => {
    const onRetry = vi.fn();
    render(
      <GeneratedFileCard
        name="schema.ts"
        status="failed"
        message="Type error in generated output"
        onRetry={onRetry}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Regenerate" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("does not offer Regenerate on a ready file", () => {
    render(<GeneratedFileCard name="schema.ts" status="ready" onRetry={() => {}} />);
    expect(
      screen.queryByRole("button", { name: "Regenerate" }),
    ).not.toBeInTheDocument();
  });

  it("renders no Regenerate affordance when onRetry is absent", () => {
    render(<GeneratedFileCard name="schema.ts" status="failed" message="boom" />);
    expect(
      screen.queryByRole("button", { name: "Regenerate" }),
    ).not.toBeInTheDocument();
  });
});
