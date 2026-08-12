import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AuditLogRow } from "@/components/agent/audit-log-row";

describe("AuditLogRow timestamp (Time adoption)", () => {
  it("renders a machine-parseable value through <time> with a dateTime attr", () => {
    const when = new Date("2026-05-12T14:02:11.000Z");
    render(<AuditLogRow timestamp={when} event="network" actor="ops" target="slack-api" />);
    const time = document.querySelector("time");
    expect(time).not.toBeNull();
    expect(time).toHaveAttribute("datetime", when.toISOString());
  });

  it("passes a freeform display string through untouched", () => {
    render(<AuditLogRow timestamp="just now" event="run" actor="ops" target="job-12" />);
    // Not parseable → the string is preserved verbatim (still inside <time>).
    expect(screen.getByText("just now")).toBeInTheDocument();
  });
});
