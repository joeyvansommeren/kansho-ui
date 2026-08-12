import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Kbd } from "@/components/ui/kbd";

describe("Kbd", () => {
  it("renders its content inside a <kbd> element", () => {
    render(<Kbd>⌘K</Kbd>);
    expect(screen.getByText("⌘K").tagName).toBe("KBD");
  });

  it("merges a custom className with the shared chip classes", () => {
    render(<Kbd className="ml-2">esc</Kbd>);
    const el = screen.getByText("esc");
    expect(el).toHaveClass("ml-2");
    expect(el).toHaveClass("bg-surface-hover");
  });
});
