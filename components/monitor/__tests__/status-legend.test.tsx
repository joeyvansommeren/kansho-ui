import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { StatusLegend } from "@/components/monitor/status-legend";

const entries = [{ status: "running" as const, count: 2 }];

describe("StatusLegend", () => {
  it("renders callback-less pills as read-only labels", () => {
    render(<StatusLegend entries={entries} variant="pills" />);

    expect(screen.getByText("Running")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /running/i }),
    ).not.toBeInTheDocument();
  });

  it("renders live filters when onSelect is provided", () => {
    const onSelect = vi.fn();
    render(
      <StatusLegend entries={entries} variant="pills" onSelect={onSelect} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /running/i }));
    expect(onSelect).toHaveBeenCalledWith("running");
  });
});
