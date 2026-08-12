import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RunControlBar } from "@/components/agent/run-control-bar";
import { TooltipProvider } from "@/components/ui/tooltip";

function renderWithTooltipProvider(ui: React.ReactElement) {
  return render(<TooltipProvider>{ui}</TooltipProvider>);
}

describe("RunControlBar", () => {
  it("omits every unavailable transition when callbacks are absent", () => {
    const { rerender } = renderWithTooltipProvider(
      <RunControlBar state="idle" />,
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    rerender(
      <TooltipProvider>
        <RunControlBar state="failed" />
      </TooltipProvider>,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders only Start in idle state", () => {
    renderWithTooltipProvider(<RunControlBar state="idle" onStart={() => {}} />);

    expect(screen.getByRole("button", { name: "Start" })).toBeEnabled();
    // The transitions that can't happen from idle are not rendered at all —
    // no wall of dimmed controls.
    for (const name of ["Pause", "Resume", "Cancel", "Retry", "Reset"]) {
      expect(screen.queryByRole("button", { name })).not.toBeInTheDocument();
    }
  });

  it("renders Pause + Cancel while running and invokes their callbacks", () => {
    const onPause = vi.fn();
    const onCancel = vi.fn();

    renderWithTooltipProvider(
      <RunControlBar state="running" onPause={onPause} onCancel={onCancel} />,
    );

    // No Start/Resume Play glyph while running.
    expect(screen.queryByRole("button", { name: "Start" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Resume" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onPause).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("exposes Resume (not a second Start) when paused", () => {
    const onResume = vi.fn();
    renderWithTooltipProvider(
      <RunControlBar state="paused" onResume={onResume} onCancel={() => {}} />,
    );

    // Start and Resume are one merged Play control — never two identical glyphs.
    expect(screen.queryByRole("button", { name: "Start" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Resume" }));
    expect(onResume).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });

  it("shows the failed state actions", () => {
    renderWithTooltipProvider(
      <RunControlBar state="failed" onRetry={() => {}} onReset={() => {}} />,
    );

    expect(screen.getByRole("button", { name: "Retry" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Reset" })).toBeEnabled();
    expect(screen.getByText("Failed")).toBeInTheDocument();
  });
});
