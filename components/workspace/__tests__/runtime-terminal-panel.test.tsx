import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RuntimeTerminalPanel } from "@/components/workspace/runtime-terminal-panel";

const LINES = [{ kind: "stdout" as const, text: "ready" }];

describe("RuntimeTerminalPanel", () => {
  it("omits an unavailable state action instead of rendering an inert button", () => {
    const { rerender } = render(<RuntimeTerminalPanel lines={LINES} />);
    expect(screen.queryByRole("button", { name: "Retry" })).not.toBeInTheDocument();

    rerender(<RuntimeTerminalPanel lines={LINES} running />);
    expect(screen.queryByRole("button", { name: "Stop" })).not.toBeInTheDocument();
  });

  it("renders and calls only the action supplied for the current state", () => {
    const onRetry = vi.fn();
    const onStop = vi.fn();
    const { rerender } = render(
      <RuntimeTerminalPanel lines={LINES} onRetry={onRetry} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: "Stop" })).not.toBeInTheDocument();

    rerender(
      <RuntimeTerminalPanel lines={LINES} running onStop={onStop} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect(onStop).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: "Retry" })).not.toBeInTheDocument();
  });
});
