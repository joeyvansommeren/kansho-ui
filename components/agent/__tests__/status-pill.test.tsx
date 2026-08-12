import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusPill } from "@/components/agent/status-pill";

describe("StatusPill", () => {
  it("renders the default label for a status", () => {
    render(<StatusPill status="running" />);
    expect(screen.getByText("Running")).toBeInTheDocument();
  });

  it("renders a custom label override", () => {
    render(<StatusPill status="success" label="Finished" />);
    expect(screen.getByText("Finished")).toBeInTheDocument();
  });

  it("renders the braille spinner (not a spinning svg) for running", () => {
    const { container } = render(<StatusPill status="running" />);
    // Running is now the kit's BrailleLoader (via <Spinner>), not a Loader2:
    // no animate-spin, and a braille frame character is present.
    expect(container.querySelector(".animate-spin")).toBeNull();
    expect(container.textContent).toMatch(/[⠀-⣿]/);
  });

  it("renders paused with a neutral tint, not a warning tint", () => {
    // Ruling: paused is neutral (status-meta.ts) — warning stays for attention.
    const { container } = render(<StatusPill status="paused" />);
    const pill = container.firstChild as HTMLElement;
    expect(pill.className).toContain("bg-surface-muted");
    expect(pill.className).not.toContain("bg-warning");
  });
});
