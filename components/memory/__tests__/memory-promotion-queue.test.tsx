import * as React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  MemoryPromotionQueue,
  type ProposedMemory,
} from "@/components/memory/memory-promotion-queue";

const PROPOSALS: ProposedMemory[] = [
  {
    id: "p-1",
    fact: "First fact",
    scope: "user-scoped",
    confidence: 0.82,
    reason: "reason one",
    source: "src-1",
  },
  {
    id: "p-2",
    fact: "Second fact",
    scope: "team-shared",
    confidence: 0.61,
    reason: "reason two",
    source: "src-2",
  },
  {
    id: "p-3",
    fact: "Third fact",
    scope: "organization-shared",
    confidence: 0.95,
    reason: "reason three",
    source: "src-3",
  },
];

describe("MemoryPromotionQueue", () => {
  it("stays single-select until a bulk handler is provided", () => {
    render(
      <MemoryPromotionQueue proposals={PROPOSALS} onApprove={() => {}} onReject={() => {}} />,
    );
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("renders a select-all header and a checkbox per row when selectable", () => {
    render(<MemoryPromotionQueue proposals={PROPOSALS} onApproveMany={() => {}} />);
    // 1 header + 3 rows.
    expect(screen.getAllByRole("checkbox")).toHaveLength(4);
    expect(screen.getByRole("checkbox", { name: "Select all proposals" })).toBeInTheDocument();
  });

  it("hides the action bar until at least one row is selected", () => {
    render(<MemoryPromotionQueue proposals={PROPOSALS} onApproveMany={() => {}} />);
    expect(screen.queryByText(/selected/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: "Select: First fact" }));
    expect(screen.getByText("1 selected")).toBeInTheDocument();
  });

  it("select-all is indeterminate for a partial selection and checks every row when clicked", () => {
    render(<MemoryPromotionQueue proposals={PROPOSALS} onApproveMany={() => {}} />);
    const selectAll = screen.getByRole("checkbox", { name: "Select all proposals" });
    fireEvent.click(screen.getByRole("checkbox", { name: "Select: First fact" }));
    expect(selectAll).toHaveAttribute("data-state", "indeterminate");
    fireEvent.click(selectAll);
    expect(screen.getByText("3 selected")).toBeInTheDocument();
  });

  it("bulk approve emits the selected ids in queue order, then clears the selection", () => {
    const onApproveMany = vi.fn();
    render(<MemoryPromotionQueue proposals={PROPOSALS} onApproveMany={onApproveMany} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select: Third fact" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Select: First fact" }));
    fireEvent.click(screen.getByRole("button", { name: "Approve 2" }));
    expect(onApproveMany).toHaveBeenCalledWith(["p-1", "p-3"]);
    // Action bar disappears once the selection is cleared.
    expect(screen.queryByText(/selected/)).not.toBeInTheDocument();
  });

  it("only renders the bulk buttons that have a handler", () => {
    render(<MemoryPromotionQueue proposals={PROPOSALS} onRejectMany={() => {}} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select: First fact" }));
    const bar = screen.getByText("1 selected").parentElement as HTMLElement;
    expect(within(bar).queryByRole("button", { name: /Approve/ })).not.toBeInTheDocument();
    expect(within(bar).getByRole("button", { name: "Reject 1" })).toBeInTheDocument();
  });

  it("drops ids from the selection when their proposal leaves the queue", () => {
    function Harness() {
      const [proposals, setProposals] = React.useState(PROPOSALS);
      return (
        <MemoryPromotionQueue
          proposals={proposals}
          onApprove={(id) => setProposals((c) => c.filter((p) => p.id !== id))}
          onApproveMany={() => {}}
        />
      );
    }
    render(<Harness />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select: First fact" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Select: Second fact" }));
    expect(screen.getByText("2 selected")).toBeInTheDocument();
    // Remove one selected row via its per-row approve button.
    const firstRow = screen.getByText("First fact").closest("li") as HTMLElement;
    fireEvent.click(within(firstRow).getByRole("button", { name: "Approve" }));
    expect(screen.getByText("1 selected")).toBeInTheDocument();
  });
});
