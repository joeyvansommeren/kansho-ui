import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusBar, StatusBarPath } from "@/components/shell/status-bar";

describe("StatusBar", () => {
  it("renders the leading and trailing slots", () => {
    render(
      <StatusBar leading={<span>branch</span>} trailing={<span>path</span>} />,
    );

    expect(screen.getByText("branch")).toBeInTheDocument();
    expect(screen.getByText("path")).toBeInTheDocument();
  });

  it("is 28px tall with a 1px top border", () => {
    const { container } = render(<StatusBar leading={<span>x</span>} />);

    expect(container.firstChild).toHaveClass("h-7");
    expect(container.firstChild).toHaveClass("border-t");
    expect(container.firstChild).toHaveClass("border-border-soft");
  });

  it("forwards className and props to the root element", () => {
    const { container } = render(
      <StatusBar className="custom-class" data-testid="bar" />,
    );

    expect(container.firstChild).toHaveClass("custom-class");
    expect(screen.getByTestId("bar")).toBeInTheDocument();
  });
});

describe("StatusBarPath", () => {
  it("renders path text in a monospace font", () => {
    render(<StatusBarPath>lib/utils.ts</StatusBarPath>);

    const path = screen.getByText("lib/utils.ts");
    expect(path).toBeInTheDocument();
    expect(path).toHaveClass("font-mono");
  });
});
