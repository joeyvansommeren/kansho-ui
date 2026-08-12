import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WindowToolbar } from "@/components/shell/window-toolbar";

describe("WindowToolbar", () => {
  it("renders the leading, center, and trailing slots", () => {
    render(
      <WindowToolbar
        leading={<span>lead</span>}
        center={<span>title</span>}
        trailing={<span>trail</span>}
      />,
    );

    expect(screen.getByText("lead")).toBeInTheDocument();
    expect(screen.getByText("title")).toBeInTheDocument();
    expect(screen.getByText("trail")).toBeInTheDocument();
  });

  it("omits the center overlay when no center slot is provided", () => {
    render(<WindowToolbar leading={<span>lead</span>} />);

    expect(screen.queryByText("title")).not.toBeInTheDocument();
    expect(screen.getByText("lead")).toBeInTheDocument();
  });

  it("reserves traffic-light inset padding only when enabled", () => {
    const { container, rerender } = render(<WindowToolbar />);
    expect(container.firstChild).toHaveClass("pl-2");
    expect(container.firstChild).not.toHaveClass("pl-[76px]");

    rerender(<WindowToolbar trafficLightInset />);
    expect(container.firstChild).toHaveClass("pl-[76px]");
    expect(container.firstChild).not.toHaveClass("pl-2");
  });

  it("forwards className and arbitrary props to the root element", () => {
    const { container } = render(
      <WindowToolbar className="custom-class" data-testid="bar" />,
    );

    expect(container.firstChild).toHaveClass("custom-class");
    expect(screen.getByTestId("bar")).toBeInTheDocument();
  });
});
