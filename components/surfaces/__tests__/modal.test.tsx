import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Sheet } from "@/components/surfaces/modal";

describe("Sheet", () => {
  it("closes on Escape by default", () => {
    const onClose = vi.fn();
    render(
      <Sheet open onClose={onClose} title="Details">
        Body
      </Sheet>,
    );
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not close on Escape when dismissible={false}", () => {
    const onClose = vi.fn();
    render(
      <Sheet open onClose={onClose} title="Details" dismissible={false}>
        Body
      </Sheet>,
    );
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("hides the close button when hideClose", () => {
    render(
      <Sheet open onClose={() => {}} title="Details" hideClose>
        Body
      </Sheet>,
    );
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });
});
