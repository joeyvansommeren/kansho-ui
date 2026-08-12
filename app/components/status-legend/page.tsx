"use client";

import * as React from "react";
import { StatusLegend } from "@/components/monitor/status-legend";
import type { StatusType } from "@/components/agent/status-types";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const ENTRIES = [
  { status: "running" as StatusType, count: 2 },
  { status: "paused" as StatusType, count: 1 },
  { status: "pending" as StatusType, count: 1 },
  { status: "success" as StatusType, count: 1 },
  { status: "error" as StatusType, count: 1 },
];

export default function Page() {
  const [active, setActive] = React.useState<StatusType | null>(null);

  return (
    <PlaygroundShell
      title="Status legend"
      description="The key to a monitoring view: which colour means what, and how many agents are in each state right now. The inline variant labels a chart or grid; the pill variant turns each status into a tappable filter."
      breadcrumb={[{ label: "Status legend" }]}
    >
      <Section title="Inline" hint="Dot + label + live count — sits above a grid or chart">
        <StatusLegend entries={ENTRIES} />
      </Section>

      <Section title="Pills as filters" hint="aria-pressed toggles; click the active pill again to clear">
        <div className="flex flex-col gap-3">
          <StatusLegend
            variant="pills"
            entries={ENTRIES}
            active={active}
            onSelect={setActive}
          />
          <p className="text-[12px] text-tertiary">
            Filtering by:{" "}
            <span className="font-medium text-primary">{active ?? "all"}</span>
          </p>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
