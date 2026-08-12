import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { A11yNotes } from "@/components/playground/a11y-notes";

describe("A11yNotes", () => {
  it("renders keyboard bindings using Kbd chips", () => {
    render(
      <A11yNotes
        keyboard={[{ keys: "Enter", action: "Activates the row." }]}
      />,
    );
    expect(screen.getByText("Enter").tagName).toBe("KBD");
    expect(screen.getByText("Activates the row.")).toBeInTheDocument();
  });

  it("renders each key of a combination as its own chip", () => {
    render(
      <A11yNotes
        keyboard={[{ keys: ["Cmd", "K"], action: "Opens the palette." }]}
      />,
    );
    expect(screen.getByText("Cmd").tagName).toBe("KBD");
    expect(screen.getByText("K").tagName).toBe("KBD");
  });

  it("renders announces and not-supported sections when provided", () => {
    render(
      <A11yNotes
        announces={["Selection changes are announced."]}
        notSupported={["Touch drag is not supported."]}
      />,
    );
    expect(screen.getByText("Announces")).toBeInTheDocument();
    expect(screen.getByText("Not supported")).toBeInTheDocument();
    expect(
      screen.getByText("Selection changes are announced."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Touch drag is not supported."),
    ).toBeInTheDocument();
  });

  it("renders an explicit not-applicable accessibility value", () => {
    render(
      <A11yNotes notApplicable="No additional behavior beyond semantic text." />,
    );
    expect(screen.getByText("Not applicable")).toBeInTheDocument();
    expect(
      screen.getByText("No additional behavior beyond semantic text."),
    ).toBeInTheDocument();
  });
});
