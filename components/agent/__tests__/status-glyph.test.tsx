import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusGlyph } from "@/components/agent/status-glyph";

describe("StatusGlyph", () => {
  it("announces its status via role=img when labelled", () => {
    render(<StatusGlyph status="success" label="Step complete" />);
    expect(screen.getByRole("img", { name: "Step complete" })).toBeInTheDocument();
  });

  it("is decorative (aria-hidden, no img role) when unlabelled", () => {
    render(<StatusGlyph status="running" />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("keeps every status layer mounted for the cross-fade", () => {
    // All non-running tints render an icon; running renders the braille span.
    // Mounting them all is what lets icon-swap cross-fade between states.
    const { container } = render(<StatusGlyph status="pending" label="Queued" />);
    expect(container.querySelectorAll(".icon-swap-state").length).toBeGreaterThan(4);
    expect(container.querySelector(".icon-swap-active")).not.toBeNull();
  });
});
