import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ToolCallGroup } from "@/components/agent/tool-call-group";
import type { ToolCallCardProps } from "@/components/agent/tool-call-card";

const THREE: ToolCallCardProps[] = [
  { toolName: "Read", status: "success", durationMs: 100 },
  { toolName: "Bash", status: "success", durationMs: 200 },
  { toolName: "Grep", status: "success", durationMs: 300 },
];

describe("ToolCallGroup", () => {
  it("summarises the count and rolls up to success when all succeed", () => {
    render(<ToolCallGroup tools={THREE} />);
    expect(screen.getByText(/Ran 3 tools/)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Success" })).toBeInTheDocument();
  });

  it("uses a singular label for a single tool", () => {
    render(
      <ToolCallGroup
        tools={[{ toolName: "Read", status: "success", durationMs: 100 }]}
      />,
    );
    // \b keeps this from matching the plural "tools".
    expect(screen.getByText(/Ran 1 tool\b/)).toBeInTheDocument();
  });

  it("escalates the rollup to error when any tool failed", () => {
    render(
      <ToolCallGroup
        tools={[
          { toolName: "Read", status: "success", durationMs: 1 },
          { toolName: "Bash", status: "error", durationMs: 1 },
        ]}
      />,
    );
    expect(screen.getByRole("img", { name: "Failed" })).toBeInTheDocument();
  });

  it("running takes precedence over a failure in the rollup", () => {
    render(
      <ToolCallGroup
        tools={[
          { toolName: "Read", status: "error" },
          { toolName: "Bash", status: "running" },
        ]}
      />,
    );
    expect(screen.getByRole("img", { name: "Running" })).toBeInTheDocument();
  });

  it("expands the tool rows when defaultOpen", () => {
    render(<ToolCallGroup tools={THREE} defaultOpen />);
    expect(screen.getByText("Read")).toBeInTheDocument();
    expect(screen.getByText("Bash")).toBeInTheDocument();
    expect(screen.getByText("Grep")).toBeInTheDocument();
  });

  it("fires onToolClick with the tool and its index", () => {
    const onToolClick = vi.fn();
    render(<ToolCallGroup tools={THREE} defaultOpen onToolClick={onToolClick} />);
    fireEvent.click(screen.getByText("Bash"));
    expect(onToolClick).toHaveBeenCalled();
    expect(onToolClick.mock.calls[0][1]).toBe(1);
  });

  it("forwards onRetry only to an errored child row", () => {
    const onRetry = vi.fn();
    render(
      <ToolCallGroup
        defaultOpen
        onRetry={onRetry}
        tools={[
          { toolName: "Read", status: "success", output: "ok", defaultOpen: true },
          { toolName: "Bash", status: "error", output: "boom", defaultOpen: true },
        ]}
      />,
    );
    // Only the failed row surfaces a retry action.
    const retries = screen.getAllByRole("button", { name: "Retry tool" });
    expect(retries).toHaveLength(1);
    fireEvent.click(retries[0]);
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onRetry.mock.calls[0][1]).toBe(1);
  });

  it("renders no retry affordance when onRetry is absent", () => {
    render(
      <ToolCallGroup
        defaultOpen
        tools={[{ toolName: "Bash", status: "error", output: "boom", defaultOpen: true }]}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Retry tool" }),
    ).not.toBeInTheDocument();
  });
});
