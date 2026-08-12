import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PropsTable } from "@/components/playground/props-table";

describe("PropsTable", () => {
  it("renders a row per prop with name, type, and description", () => {
    render(
      <PropsTable
        rows={[
          {
            prop: "onRetry",
            type: "() => void",
            description: "Fires when retry is clicked.",
          },
        ]}
      />,
    );
    expect(screen.getByText("onRetry")).toBeInTheDocument();
    expect(screen.getByText("() => void")).toBeInTheDocument();
    expect(screen.getByText("Fires when retry is clicked.")).toBeInTheDocument();
  });

  it("omits the Component column when no row sets `component`", () => {
    render(
      <PropsTable rows={[{ prop: "a", type: "string", description: "d" }]} />,
    );
    expect(screen.queryByText("Component")).not.toBeInTheDocument();
  });

  it("shows the Component column when any row sets `component`", () => {
    render(
      <PropsTable
        rows={[
          { component: "Card", prop: "a", type: "string", description: "d" },
        ]}
      />,
    );
    expect(screen.getByText("Component")).toBeInTheDocument();
    expect(screen.getByText("Card")).toBeInTheDocument();
  });

  it("shows the Default column and a required tag when provided", () => {
    render(
      <PropsTable
        rows={[
          {
            prop: "size",
            type: "'sm' | 'md'",
            default: "'md'",
            required: true,
            description: "Size preset.",
          },
        ]}
      />,
    );
    expect(screen.getByText("Default")).toBeInTheDocument();
    expect(screen.getByText("'md'")).toBeInTheDocument();
    expect(screen.getByText("required")).toBeInTheDocument();
  });

  it("states an explicit not-applicable API instead of rendering an empty table", () => {
    render(
      <PropsTable
        rows={[]}
        emptyMessage="Not applicable. This module exports constants only."
      />,
    );
    expect(
      screen.getByText("Not applicable. This module exports constants only."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
