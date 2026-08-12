import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ToolCallCard } from "@/components/agent/tool-call-card";

describe("ToolCallCard variants", () => {
  it("defaults to the card variant with card chrome", () => {
    const { container } = render(
      <ToolCallCard toolName="filesystem.read" status="success" input={{ a: 1 }} />,
    );
    expect(container.firstChild).toHaveClass("shadow-card");
    expect(screen.getByText("filesystem.read")).toBeInTheDocument();
  });

  it("renders a collapsed name · summary line in the row variant", () => {
    const { container } = render(
      <ToolCallCard
        variant="row"
        toolName="Explored"
        summary="2 read"
        status="success"
      />,
    );
    expect(container.firstChild).not.toHaveClass("shadow-card");
    expect(screen.getByText("Explored")).toBeInTheDocument();
    expect(screen.getByText(/2 read/)).toBeInTheDocument();
  });

  it("expands the row variant to the detail body on click", () => {
    render(
      <ToolCallCard
        variant="row"
        toolName="Explored"
        summary="2 read"
        status="success"
        output="found the writer"
      />,
    );
    expect(screen.queryByText("found the writer")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByText("found the writer")).toBeInTheDocument();
  });

  it("shows the error status pill in the collapsed row header", () => {
    render(
      <ToolCallCard
        variant="row"
        toolName="Bash"
        summary="bun run test"
        status="error"
      />,
    );
    // StatusPill renders STATUS_LABEL.error = "Failed" inline on the row.
    expect(screen.getByText("Failed")).toBeInTheDocument();
  });

  it("leads the row with a status glyph so running reads distinctly from done", () => {
    // A running row previously showed no status at all (error-only); the leading
    // StatusGlyph now names the state for sighted and assistive users alike.
    render(
      <ToolCallCard
        variant="row"
        toolName="Bash"
        summary="bun run test"
        status="running"
      />,
    );
    expect(screen.getByRole("img", { name: "Running" })).toBeInTheDocument();
  });
});

describe("ToolCallCard error recovery", () => {
  it("renders a Retry tool action beside the error output and fires onRetry", () => {
    const onRetry = vi.fn();
    render(
      <ToolCallCard
        toolName="Bash"
        status="error"
        output="exit code 1"
        onRetry={onRetry}
        defaultOpen
      />,
    );
    const retry = screen.getByRole("button", { name: "Retry tool" });
    fireEvent.click(retry);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("renders no retry affordance when onRetry is absent", () => {
    render(
      <ToolCallCard toolName="Bash" status="error" output="exit code 1" defaultOpen />,
    );
    expect(
      screen.queryByRole("button", { name: "Retry tool" }),
    ).not.toBeInTheDocument();
  });

  it("does not offer retry on a successful call", () => {
    render(
      <ToolCallCard
        toolName="Bash"
        status="success"
        output="ok"
        onRetry={() => {}}
        defaultOpen
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Retry tool" }),
    ).not.toBeInTheDocument();
  });
});
