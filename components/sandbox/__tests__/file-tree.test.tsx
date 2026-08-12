import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FileTree, type FileNode } from "@/components/sandbox/file-tree";

const NODES: FileNode[] = [
  {
    id: "src",
    name: "src",
    kind: "folder",
    defaultOpen: true,
    children: [{ id: "index", name: "index.ts", kind: "file", language: "ts" }],
  },
];

describe("FileTree", () => {
  it("renders callback-less file rows as non-interactive tree items", () => {
    render(<FileTree nodes={NODES} />);

    const file = screen.getByRole("treeitem", { name: "index.ts" });
    expect(file).not.toBeInstanceOf(HTMLButtonElement);
    expect(screen.getByRole("treeitem", { name: "src" })).toBeInstanceOf(
      HTMLButtonElement,
    );
  });

  it("makes file rows actionable when selection is available", () => {
    const onSelect = vi.fn();
    render(<FileTree nodes={NODES} onSelect={onSelect} />);

    const file = screen.getByRole("treeitem", { name: "index.ts" });
    expect(file).toBeInstanceOf(HTMLButtonElement);
    fireEvent.click(file);
    expect(onSelect).toHaveBeenCalledWith("index");
  });
});
