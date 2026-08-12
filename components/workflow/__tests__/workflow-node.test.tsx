import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { WorkflowNode } from "@/components/workflow/workflow-node";
import { WorkflowCanvas } from "@/components/workflow/workflow-canvas";

describe("WorkflowNode keyboard model (standalone)", () => {
  it("a clickable node is a focusable button named with label + status", () => {
    render(<WorkflowNode title="Plan & dispatch" type="agent" status="running" onClick={() => {}} />);
    const node = screen.getByRole("button", { name: /Plan & dispatch/ });
    expect(node).toHaveAttribute("tabindex", "0");
    expect(node).toHaveAccessibleName(/agent/);
    expect(node).toHaveAccessibleName(/status running/);
  });

  it("activates on Enter and Space when clickable", () => {
    const onClick = vi.fn();
    render(<WorkflowNode title="Notify" onClick={onClick} />);
    const node = screen.getByRole("button", { name: /Notify/ });
    fireEvent.keyDown(node, { key: "Enter" });
    fireEvent.keyDown(node, { key: " " });
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("a non-clickable standalone node is not a tab stop", () => {
    const { container } = render(<WorkflowNode title="Read queue" type="source" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).not.toHaveAttribute("tabindex");
  });
});

describe("WorkflowNode keyboard model (inside a canvas)", () => {
  it("roves one tab stop and moves focus with arrow keys in document order", () => {
    render(
      <WorkflowCanvas>
        <WorkflowNode title="First" onClick={() => {}} />
        <WorkflowNode title="Second" onClick={() => {}} />
      </WorkflowCanvas>,
    );
    const first = screen.getByRole("button", { name: /First/ });
    const second = screen.getByRole("button", { name: /Second/ });

    // Roving tabindex: the first registered node owns the single tab stop.
    expect(first).toHaveAttribute("tabindex", "0");
    expect(second).toHaveAttribute("tabindex", "-1");

    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(document.activeElement).toBe(second);

    fireEvent.keyDown(second, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(first);
  });
});
