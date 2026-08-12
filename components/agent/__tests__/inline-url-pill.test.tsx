import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InlineUrlPill } from "@/components/agent/inline-url-pill";

describe("InlineUrlPill", () => {
  it("strips protocol and www, showing host + path", () => {
    render(<InlineUrlPill url="https://www.youtube.com/watch?v=4y33h81phKU" />);
    expect(
      screen.getByText("youtube.com/watch?v=4y33h81phKU"),
    ).toBeInTheDocument();
  });

  it("renders an external link to the full url", () => {
    render(<InlineUrlPill url="https://github.com/vercel/next.js" />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "https://github.com/vercel/next.js");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer");
  });

  it("truncates a long display with a trailing ellipsis", () => {
    render(
      <InlineUrlPill
        url="https://example.com/very/long/path/segment"
        maxLength={12}
      />,
    );
    expect(screen.getByText("example.com…")).toBeInTheDocument();
  });

  it("uses the label override for the visible text", () => {
    render(<InlineUrlPill url="https://github.com/x/y" label="the repo" />);
    expect(screen.getByText("the repo")).toBeInTheDocument();
  });

  it("shows a no-network monogram tile — never a third-party favicon image", () => {
    const { container } = render(<InlineUrlPill url="https://example.com/path" />);
    // No <img> means no browsed domain is leaked to a favicon service.
    expect(container.querySelector("img")).not.toBeInTheDocument();
    // The host's first letter stands in for the favicon.
    expect(screen.getByText("E")).toBeInTheDocument();
  });

  it("updates the monogram when the url prop changes", () => {
    const { rerender } = render(<InlineUrlPill url="https://example.com/x" />);
    expect(screen.getByText("E")).toBeInTheDocument();

    rerender(<InlineUrlPill url="https://github.com/x/y" />);
    expect(screen.getByText("G")).toBeInTheDocument();
  });

  it("shows a globe and raw text for non-web schemes", () => {
    const { container } = render(<InlineUrlPill url="mailto:user@example.com" />);
    expect(screen.getByText("mailto:user@example.com")).toBeInTheDocument();
    expect(container.querySelector("img")).not.toBeInTheDocument();
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("keeps the hash fragment in the display", () => {
    render(<InlineUrlPill url="https://example.com/docs#install" maxLength={64} />);
    expect(screen.getByText("example.com/docs#install")).toBeInTheDocument();
  });
});
