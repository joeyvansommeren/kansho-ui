import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CommandPalette } from "@/components/shell/command-palette";

describe("CommandPalette", () => {
  const baseItems = [
    {
      id: "open",
      label: "Open file",
      description: "Open a file from workspace",
      group: "Files",
      onSelect: vi.fn(),
    },
    {
      id: "run",
      label: "Run tests",
      description: "Execute test suite",
      group: "Actions",
      onSelect: vi.fn(),
    },
  ];

  it("renders grouped command items", () => {
    render(<CommandPalette open onClose={vi.fn()} items={baseItems} />);

    expect(screen.getByText("Files")).toBeInTheDocument();
    expect(screen.getByText("Actions")).toBeInTheDocument();
    expect(screen.getByText("Open file")).toBeInTheDocument();
    expect(screen.getByText("Run tests")).toBeInTheDocument();
  });

  it("runs item onSelect and closes when an item is selected", () => {
    const onClose = vi.fn();
    const onSelect = vi.fn();
    const items = [{ id: "open", label: "Open", group: "General", onSelect }];

    render(<CommandPalette open onClose={onClose} items={items} />);
    fireEvent.click(screen.getByText("Open"));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("derives the footer count from cmdk's filtered state", () => {
    render(<CommandPalette open onClose={vi.fn()} items={baseItems} />);

    fireEvent.change(screen.getByPlaceholderText(/type a command/i), {
      target: { value: "open" },
    });

    // "open" matches only the first item; the footer must agree with the list
    // rather than a divergent hand-rolled substring count.
    expect(
      screen.getByText(
        (_, el) => el?.textContent === "1 of 2 matches",
      ),
    ).toBeInTheDocument();
  });

  it("constrains width to the viewport gutter on small screens", () => {
    render(<CommandPalette open onClose={vi.fn()} items={baseItems} />);
    // Guards the small-viewport fix: a 16px gutter each side, widening to the
    // 480px floor only at sm+.
    expect(screen.getByRole("dialog")).toHaveClass("w-[calc(100vw-32px)]");
  });

  it("shows empty action and executes it for unmatched query", () => {
    const onClose = vi.fn();
    const onEmptyAction = vi.fn();

    render(
      <CommandPalette
        open
        onClose={onClose}
        items={baseItems}
        onEmptyAction={onEmptyAction}
        emptyActionLabel={(q) => `Search for ${q}`}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText(/type a command/i), {
      target: { value: "zzzz" },
    });

    const button = screen.getByRole("button", { name: "Search for zzzz" });
    fireEvent.click(button);

    expect(onEmptyAction).toHaveBeenCalledWith("zzzz");
    expect(onClose).toHaveBeenCalled();
  });
});
