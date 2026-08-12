import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InlineArtifactCard } from "@/components/agent/inline-artifact-card";

describe("InlineArtifactCard", () => {
  it("renders the name and one-line meta", () => {
    render(
      <InlineArtifactCard
        kind="report"
        name="risk-report.pdf"
        meta="PDF · 82 KB"
        onOpen={() => {}}
      />,
    );
    expect(screen.getByText("risk-report.pdf")).toBeInTheDocument();
    expect(screen.getByText("PDF · 82 KB")).toBeInTheDocument();
  });

  it("calls onOpen from the primary Open action", () => {
    const onOpen = vi.fn();
    render(<InlineArtifactCard kind="file" name="a.ts" onOpen={onOpen} />);
    fireEvent.click(screen.getByRole("button", { name: /Open/ }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("renders Diff and Download only when their handlers are provided", () => {
    const { rerender } = render(
      <InlineArtifactCard kind="file" name="a.ts" onOpen={() => {}} />,
    );
    expect(
      screen.queryByRole("button", { name: "View diff" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Download" }),
    ).not.toBeInTheDocument();

    rerender(
      <InlineArtifactCard
        kind="file"
        name="a.ts"
        onOpen={() => {}}
        onDiff={() => {}}
        onDownload={() => {}}
      />,
    );
    expect(
      screen.getByRole("button", { name: "View diff" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Download" })).toBeInTheDocument();
  });

  it("fires onDiff and onDownload", () => {
    const onDiff = vi.fn();
    const onDownload = vi.fn();
    render(
      <InlineArtifactCard
        kind="patch"
        name="p.patch"
        onOpen={() => {}}
        onDiff={onDiff}
        onDownload={onDownload}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "View diff" }));
    fireEvent.click(screen.getByRole("button", { name: "Download" }));
    expect(onDiff).toHaveBeenCalledTimes(1);
    expect(onDownload).toHaveBeenCalledTimes(1);
  });
});
