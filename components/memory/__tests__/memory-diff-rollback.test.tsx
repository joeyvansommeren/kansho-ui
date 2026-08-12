import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemoryDiffRollback } from "@/components/memory/memory-diff-rollback";

const REQUIRED_PROPS = {
  before: "Old value",
  after: "Current value",
  changedBy: "corrected by operator",
  timestamp: "2026-08-11 21:42",
};

describe("MemoryDiffRollback", () => {
  it("does not offer restoration when no restore callback is available", () => {
    render(<MemoryDiffRollback {...REQUIRED_PROPS} />);

    expect(
      screen.queryByRole("button", { name: "Restore previous value" }),
    ).not.toBeInTheDocument();
  });

  it("offers restoration only when the value is restorable and a callback is available", () => {
    const onRestore = vi.fn();
    const { rerender } = render(
      <MemoryDiffRollback {...REQUIRED_PROPS} restorable={false} onRestore={onRestore} />,
    );
    expect(
      screen.queryByRole("button", { name: "Restore previous value" }),
    ).not.toBeInTheDocument();

    rerender(<MemoryDiffRollback {...REQUIRED_PROPS} onRestore={onRestore} />);
    fireEvent.click(screen.getByRole("button", { name: "Restore previous value" }));
    expect(onRestore).toHaveBeenCalledTimes(1);
  });
});
