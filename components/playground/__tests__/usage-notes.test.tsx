import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { UsageNotes } from "@/components/playground/usage-notes";

describe("UsageNotes", () => {
  it("renders do and don't items under labelled headings", () => {
    render(
      <UsageNotes
        dos={["Use for repeated actions."]}
        donts={["Use for destructive live actions."]}
      />,
    );
    expect(screen.getByText("Do")).toBeInTheDocument();
    expect(screen.getByText("Don't")).toBeInTheDocument();
    expect(screen.getByText("Use for repeated actions.")).toBeInTheDocument();
    expect(
      screen.getByText("Use for destructive live actions."),
    ).toBeInTheDocument();
  });

  it("renders when-to-use guidance", () => {
    render(<UsageNotes whenToUse="Any list of results." />);
    expect(screen.getByText("When to use")).toBeInTheDocument();
    expect(screen.getByText("Any list of results.")).toBeInTheDocument();
  });

  it("omits a column when its list is empty", () => {
    render(<UsageNotes dos={["Only a do."]} />);
    expect(screen.getByText("Do")).toBeInTheDocument();
    expect(screen.queryByText("Don't")).not.toBeInTheDocument();
  });

  it("renders explicit limitations", () => {
    render(
      <UsageNotes
        limitations={["Requires the host application to persist changes."]}
      />,
    );
    expect(screen.getByText("Limitations")).toBeInTheDocument();
    expect(
      screen.getByText("Requires the host application to persist changes."),
    ).toBeInTheDocument();
  });
});
