import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BrowserPreview } from "@/components/sandbox/browser-preview";

describe("BrowserPreview", () => {
  it("does not expose decorative reload chrome as an enabled action", () => {
    render(<BrowserPreview />);

    expect(screen.queryByRole("button", { name: "Reload" })).toBeNull();
  });

  it("exposes reload only when its host callback exists", () => {
    const onReload = vi.fn();
    render(<BrowserPreview onReload={onReload} />);

    fireEvent.click(screen.getByRole("button", { name: "Reload" }));
    expect(onReload).toHaveBeenCalledOnce();
  });

  it("removes viewport-width motion when reduced motion is requested", () => {
    const { container } = render(<BrowserPreview />);

    expect(container.querySelector("[style*='width']")).toHaveClass(
      "motion-reduce:transition-none",
    );
  });
});
