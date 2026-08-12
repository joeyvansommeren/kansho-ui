import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LogTable } from "@/components/surfaces/log-table";

describe("LogTable", () => {
  it("uses the caption as the table's accessible name", () => {
    render(
      <LogTable
        caption="Operator stream"
        entries={[
          {
            id: "event-1",
            ts: "14:02:11",
            level: "info",
            source: "orchestrator",
            message: "Run started",
          },
        ]}
      />,
    );

    expect(
      screen.getByRole("table", { name: "Operator stream" }),
    ).toBeVisible();
  });

  it("provides scoped headers and a consistent source column", () => {
    render(
      <LogTable
        entries={[
          {
            id: "event-1",
            ts: "14:02:11",
            level: "info",
            source: "orchestrator",
            message: "Run started",
          },
          {
            id: "event-2",
            ts: "14:02:12",
            level: "warn",
            message: "Retrying",
          },
        ]}
      />,
    );

    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toEqual(["Timestamp", "Level", "Source", "Message"]);
    const bodyRows = screen.getAllByRole("row").slice(1);
    expect(bodyRows).toHaveLength(2);
    for (const row of bodyRows) {
      expect(row.querySelectorAll("td")).toHaveLength(4);
    }
    expect(bodyRows[1].querySelectorAll("td")[2]).toBeEmptyDOMElement();
  });
});
