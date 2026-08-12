import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LongRunningTaskCard } from "@/components/agent/long-running-task-card";

describe("LongRunningTaskCard status glyph", () => {
  it("does not show a permanent spinner when the task is complete", () => {
    // Regression: the leading circle used to render an always-mounted Loader2
    // (with animate-spin only toggled by class), so a finished task read as
    // hung. The shared StatusGlyph settles to a tick instead.
    const { container } = render(
      <LongRunningTaskCard title="Generate report" status="success" elapsed="3m" />,
    );
    expect(container.querySelector(".animate-spin")).toBeNull();
    // The glyph itself is mounted (its cross-fade layers carry icon-swap-state).
    expect(container.querySelector(".icon-swap-active")).not.toBeNull();
  });

  it("renders the shared status glyph while running", () => {
    const { container } = render(
      <LongRunningTaskCard title="Indexing" status="running" elapsed="12s" />,
    );
    expect(container.querySelector(".icon-swap-active")).not.toBeNull();
  });
});

describe("LongRunningTaskCard error recovery", () => {
  it("renders retry and dismiss in the error state and fires them", () => {
    const onRetry = vi.fn();
    const onDismiss = vi.fn();
    render(
      <LongRunningTaskCard
        title="Generate report"
        status="error"
        elapsed="3m"
        onRetry={onRetry}
        onDismiss={onDismiss}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("does not render retry or dismiss while running", () => {
    render(
      <LongRunningTaskCard
        title="Indexing"
        status="running"
        elapsed="12s"
        onRetry={() => {}}
        onDismiss={() => {}}
        onPause={() => {}}
        onCancel={() => {}}
      />,
    );
    expect(screen.queryByRole("button", { name: "Retry" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Dismiss" })).not.toBeInTheDocument();
    // Pause and cancel still belong to the running state.
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });

  it("does not render pause or cancel in the error state", () => {
    render(
      <LongRunningTaskCard
        title="Generate report"
        status="error"
        elapsed="3m"
        onPause={() => {}}
        onCancel={() => {}}
      />,
    );
    expect(screen.queryByRole("button", { name: "Pause" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();
  });
});
