import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WorkflowCanvas } from "@/components/workflow/workflow-canvas";

/** The inner transform layer is the only element carrying a `scale(` transform. */
function transformOf(root: HTMLElement) {
  const layer = root.querySelector<HTMLElement>('[style*="scale("]');
  if (!layer) throw new Error("no transform layer");
  return layer.style.transform;
}

describe("WorkflowCanvas (static)", () => {
  it("renders no viewport chrome and takes no focus by default", () => {
    render(<WorkflowCanvas>content</WorkflowCanvas>);
    expect(screen.queryByRole("application")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Zoom in" })).not.toBeInTheDocument();
  });
});

describe("WorkflowCanvas (interactive)", () => {
  it("exposes a focusable application region with default zoom controls", () => {
    render(<WorkflowCanvas interactive>content</WorkflowCanvas>);
    const region = screen.getByRole("application", { name: "Workflow canvas" });
    expect(region).toHaveAttribute("tabindex", "0");
    for (const name of ["Zoom in", "Zoom out", "Reset view", "Fit to view"]) {
      expect(screen.getByRole("button", { name })).toBeInTheDocument();
    }
  });

  it("lets a custom controls slot override the default cluster", () => {
    render(
      <WorkflowCanvas interactive controls={<button type="button">custom</button>}>
        content
      </WorkflowCanvas>,
    );
    expect(screen.getByRole("button", { name: "custom" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Zoom in" })).not.toBeInTheDocument();
  });

  it("zooms in and out from the keyboard and resets with 0", () => {
    render(<WorkflowCanvas interactive>content</WorkflowCanvas>);
    const region = screen.getByRole("application");
    expect(transformOf(region)).toContain("scale(1)");
    fireEvent.keyDown(region, { key: "+" });
    expect(transformOf(region)).toContain("scale(1.2)");
    fireEvent.keyDown(region, { key: "0" });
    expect(transformOf(region)).toContain("scale(1)");
  });

  it("pans with the arrow keys", () => {
    render(<WorkflowCanvas interactive>content</WorkflowCanvas>);
    const region = screen.getByRole("application");
    fireEvent.keyDown(region, { key: "ArrowRight" });
    expect(transformOf(region)).toContain("translate(48px, 0px)");
    fireEvent.keyDown(region, { key: "ArrowDown" });
    expect(transformOf(region)).toContain("translate(48px, 48px)");
  });

  it("zooms toward the cursor on ctrl/cmd wheel", () => {
    render(<WorkflowCanvas interactive>content</WorkflowCanvas>);
    const region = screen.getByRole("application");
    const before = transformOf(region);
    fireEvent.wheel(region, { ctrlKey: true, deltaY: -120 });
    expect(transformOf(region)).not.toBe(before);
  });

  it("ignores a plain wheel (that is page scroll, not zoom)", () => {
    render(<WorkflowCanvas interactive>content</WorkflowCanvas>);
    const region = screen.getByRole("application");
    const before = transformOf(region);
    fireEvent.wheel(region, { deltaY: -120 });
    expect(transformOf(region)).toBe(before);
  });
});
