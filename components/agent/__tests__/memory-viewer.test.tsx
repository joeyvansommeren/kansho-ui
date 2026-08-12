import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemoryViewer, type MemoryItem } from "@/components/agent/memory-viewer";

const items: MemoryItem[] = [
  { id: "1", fact: "Prefers Postmark for outbound email.", kind: "persistent" },
];

describe("MemoryViewer delete confirmation", () => {
  it("requires two clicks to delete a fact", () => {
    const onDelete = vi.fn();
    render(<MemoryViewer items={items} onDelete={onDelete} />);

    const del = screen.getByRole("button", { name: "Delete fact" });
    fireEvent.click(del);
    expect(onDelete).not.toHaveBeenCalled();

    fireEvent.click(del);
    expect(onDelete).toHaveBeenCalledWith("1");
  });

  it("arms with the destructive danger ring on first click", () => {
    render(<MemoryViewer items={items} onDelete={() => {}} />);
    const del = screen.getByRole("button", { name: "Delete fact" });
    fireEvent.click(del);
    expect(del).toHaveClass("focus-visible:ring-danger-strong/20");
  });
});
