import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RunSummaryCard } from "@/components/sandbox/run-summary-card";

describe("RunSummaryCard recovery", () => {
  it("offers re-run and view logs on a failed run and fires them", () => {
    const onRerun = vi.fn();
    const onViewLogs = vi.fn();
    render(
      <RunSummaryCard
        runId="run_01"
        outcome="failed"
        duration="1m 2s"
        onRerun={onRerun}
        onViewLogs={onViewLogs}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Re-run" }));
    fireEvent.click(screen.getByRole("button", { name: "View logs" }));
    expect(onRerun).toHaveBeenCalledTimes(1);
    expect(onViewLogs).toHaveBeenCalledTimes(1);
  });

  it("does not offer recovery on a passed run", () => {
    render(
      <RunSummaryCard
        runId="run_01"
        outcome="passed"
        duration="1m 2s"
        onRerun={() => {}}
        onViewLogs={() => {}}
      />,
    );
    expect(screen.queryByRole("button", { name: "Re-run" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "View logs" })).not.toBeInTheDocument();
  });

  it("renders no recovery affordances when handlers are absent", () => {
    render(<RunSummaryCard runId="run_01" outcome="failed" duration="1m 2s" />);
    expect(screen.queryByRole("button", { name: "Re-run" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "View logs" })).not.toBeInTheDocument();
  });
});
