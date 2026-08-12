import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DataTable } from "@/components/surfaces/data-table";

type Row = { id: string; name: string; value: number };

const rows: Row[] = [
  { id: "a", name: "Alpha", value: 10 },
  { id: "b", name: "Beta", value: 20 },
];

const columns = [
  {
    id: "name",
    header: "Name",
    cell: (row: Row) => row.name,
    sortable: true,
  },
  {
    id: "value",
    header: "Value",
    cell: (row: Row) => String(row.value),
    monospace: true,
    align: "right" as const,
  },
];

describe("DataTable", () => {
  it("uses the caption as the table's accessible name", () => {
    render(<DataTable columns={columns} rows={rows} caption="Recent runs" />);

    expect(screen.getByRole("table", { name: "Recent runs" })).toBeVisible();
  });

  it("renders empty state and optional action", () => {
    const onEmptyAction = vi.fn();
    render(
      <DataTable
        columns={columns}
        rows={[]}
        emptyLabel="No data"
        emptyActionLabel="Create"
        onEmptyAction={onEmptyAction}
      />,
    );

    expect(screen.getByText("No data")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Create" }));
    expect(onEmptyAction).toHaveBeenCalledTimes(1);
  });

  it("calls onSort for sortable columns", () => {
    const onSort = vi.fn();
    render(<DataTable columns={columns} rows={rows} onSort={onSort} />);

    fireEvent.click(screen.getByRole("button", { name: /name/i }));
    expect(onSort).toHaveBeenCalledWith("name");
  });

  it("supports row click and keyboard activation", () => {
    const onRowClick = vi.fn();
    render(<DataTable columns={columns} rows={rows} onRowClick={onRowClick} />);

    const row = screen.getByText("Alpha").closest("tr");
    expect(row).toBeTruthy();

    fireEvent.click(row!);
    fireEvent.keyDown(row!, { key: "Enter" });
    fireEvent.keyDown(row!, { key: " " });

    expect(onRowClick).toHaveBeenCalledTimes(3);
    expect(onRowClick).toHaveBeenNthCalledWith(1, rows[0]);
  });

  it("gives interactive rows an accessible action label", () => {
    render(
      <DataTable
        columns={columns}
        rows={rows}
        onRowClick={() => {}}
        getRowLabel={(row) => `Open ${row.name}`}
      />,
    );
    expect(screen.getByRole("row", { name: "Open Alpha" })).toBeInTheDocument();
  });

  it("renders skeleton rows instead of the empty state while loading", () => {
    const { container } = render(
      <DataTable columns={columns} rows={[]} loading={3} emptyLabel="No data" />,
    );
    expect(container.querySelectorAll("tbody tr")).toHaveLength(3);
    expect(screen.queryByText("No data")).not.toBeInTheDocument();
  });

  it("renders a checkbox per row plus a select-all header when selectable", () => {
    const onSelectionChange = vi.fn();
    render(
      <DataTable
        columns={columns}
        rows={rows}
        selectable
        selectedKeys={[]}
        onSelectionChange={onSelectionChange}
      />,
    );
    expect(screen.getAllByRole("checkbox")).toHaveLength(rows.length + 1);

    fireEvent.click(screen.getByLabelText("Select all rows"));
    expect(onSelectionChange).toHaveBeenCalledWith(["a", "b"]);
  });

  it("marks the header checkbox indeterminate on a partial selection", () => {
    render(
      <DataTable
        columns={columns}
        rows={rows}
        selectable
        selectedKeys={["a"]}
        onSelectionChange={() => {}}
      />,
    );
    expect(screen.getByLabelText("Select all rows")).toHaveAttribute(
      "aria-checked",
      "mixed",
    );
  });

  it("toggles a single row without discarding the existing selection", () => {
    const onSelectionChange = vi.fn();
    render(
      <DataTable
        columns={columns}
        rows={rows}
        selectable
        selectedKeys={["a"]}
        onSelectionChange={onSelectionChange}
        getRowLabel={(row) => row.name}
      />,
    );
    fireEvent.click(screen.getByLabelText("Select Beta"));
    expect(onSelectionChange).toHaveBeenCalledWith(["a", "b"]);
  });
});
