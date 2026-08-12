import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Spinner } from "@/components/loaders/spinner";

describe("Spinner", () => {
  it("renders a braille frame character", () => {
    const { container } = render(<Spinner />);
    expect(container.textContent).toMatch(/[⠀-⣿]/);
  });

  it("is decorative (aria-hidden) with no label", () => {
    const { container } = render(<Spinner />);
    expect(container.querySelector("[aria-hidden='true']")).not.toBeNull();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("announces via role=status when labelled", () => {
    render(<Spinner label="Loading results" />);
    expect(screen.getByRole("status", { name: "Loading results" })).toBeInTheDocument();
  });

  it("applies the size preset and forwards a className", () => {
    const { container } = render(<Spinner size="md" className="text-accent" />);
    const el = container.firstChild as HTMLElement;
    expect(el.className).toContain("text-[15px]");
    expect(el.className).toContain("text-accent");
  });
});
