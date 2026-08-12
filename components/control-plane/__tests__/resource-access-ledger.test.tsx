import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  ResourceAccessLedger,
  type ResourceAccessEntry,
} from "@/components/control-plane/resource-access-ledger";

const ENTRIES: ResourceAccessEntry[] = [
  {
    id: "e1",
    ts: "14:02:11",
    agent: { name: "Plan" },
    resource: { kind: "database", label: "postgres" },
    action: "write",
    decision: "allowed",
  },
  {
    id: "e2",
    ts: "14:01:42",
    agent: { name: "Notifier" },
    resource: { kind: "network", label: "slack-api" },
    action: "exec",
    decision: "denied",
  },
  {
    id: "e3",
    ts: "14:01:18",
    agent: { name: "Embedder" },
    resource: { kind: "scope", label: "voyage-embed" },
    action: "exec",
    decision: "blocked",
  },
];

describe("ResourceAccessLedger", () => {
  it("exposes a native table with a caption and named column headers", () => {
    render(<ResourceAccessLedger caption="Access events" entries={ENTRIES} />);

    const table = screen.getByRole("table", { name: "Access events" });
    expect(table).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Time" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Resource type" })).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "Action and resource" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Agent" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Decision" })).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(ENTRIES.length + 1);
  });

  it("renders the column header even with no rows", () => {
    render(<ResourceAccessLedger entries={[]} emptyLabel="Nothing here" />);
    expect(screen.getByText("Action · resource")).toBeInTheDocument();
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
  });

  it("keeps inspection keyboard-reachable without adding an Inspect column", () => {
    render(<ResourceAccessLedger entries={ENTRIES} onInspect={() => {}} />);
    expect(screen.queryByText("Inspect")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Inspect postgres" })).toBeInTheDocument();
  });

  it("the inspect control emits the entry id", () => {
    const onInspect = vi.fn();
    render(<ResourceAccessLedger entries={ENTRIES} onInspect={onInspect} />);
    fireEvent.click(screen.getByRole("button", { name: "Inspect postgres" }));
    expect(onInspect).toHaveBeenCalledWith("e1");
  });

  it("Time header sorts via the data-table grammar", () => {
    const onSort = vi.fn();
    render(
      <ResourceAccessLedger
        entries={ENTRIES}
        sortBy={{ id: "ts", direction: "desc" }}
        onSort={onSort}
      />,
    );
    const sortButton = screen.getByRole("button", { name: "Time, sorted descending" });
    fireEvent.click(sortButton);
    expect(onSort).toHaveBeenCalledWith("ts");
  });

  it("shows the default decision filter and filters rows internally", () => {
    render(<ResourceAccessLedger entries={ENTRIES} />);
    // All + three decisions.
    expect(screen.getByRole("button", { name: "All" })).toBeInTheDocument();
    expect(screen.getByText("postgres")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Denied/ }));
    expect(screen.queryByText("postgres")).not.toBeInTheDocument();
    expect(screen.getByText("slack-api")).toBeInTheDocument();
  });

  it("a custom toolbar replaces the default decision filter", () => {
    render(
      <ResourceAccessLedger
        entries={ENTRIES}
        toolbar={<span>custom toolbar</span>}
      />,
    );
    expect(screen.getByText("custom toolbar")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "All" })).not.toBeInTheDocument();
  });

  it("supports a controlled decision filter", () => {
    const onChange = vi.fn();
    render(
      <ResourceAccessLedger
        entries={ENTRIES}
        decisionFilter="blocked"
        onDecisionFilterChange={onChange}
      />,
    );
    // Controlled value hides the non-matching rows.
    expect(screen.queryByText("postgres")).not.toBeInTheDocument();
    expect(screen.getByText("voyage-embed")).toBeInTheDocument();
    // Toggling the active pill clears it through the callback.
    fireEvent.click(screen.getByRole("button", { name: /Blocked/ }));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("wires container-query reflow: an @container body and folding grid areas", () => {
    const { container } = render(
      <ResourceAccessLedger entries={ENTRIES} onInspect={() => {}} />,
    );
    // The scroll body is the query container the rows fold against.
    expect(container.querySelector(".\\@container")).not.toBeNull();
    // The row carries both the wide and the narrow (folded) grid-area maps.
    const row = screen.getByText("postgres").closest("tr") as HTMLElement;
    expect(row.className).toContain("grid-template-areas");
    expect(row.className).toContain("@max-[30rem]:");
  });

  it("shows the load-more footer only when more rows exist", () => {
    const onLoadMore = vi.fn();
    const { rerender } = render(
      <ResourceAccessLedger entries={ENTRIES} totalCount={9} onLoadMore={onLoadMore} />,
    );
    expect(screen.getByText("Showing 3 of 9")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(onLoadMore).toHaveBeenCalledTimes(1);

    rerender(<ResourceAccessLedger entries={ENTRIES} totalCount={3} onLoadMore={onLoadMore} />);
    expect(screen.queryByText(/Showing/)).not.toBeInTheDocument();
  });
});
