"use client";

import * as React from "react";
import {
  MemoryLayerOverview,
  type MemoryLayerStat,
} from "@/components/memory/memory-layer-overview";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { A11yNotes } from "@/components/playground/a11y-notes";
import type { MemoryLayer } from "@/components/memory/memory-types";

const LAYERS: MemoryLayerStat[] = [
  { layer: "conversation", factCount: 4, retention: "until thread ends" },
  { layer: "session", factCount: 11, retention: "8h idle", note: "1 lock held" },
  { layer: "user", factCount: 38, retention: "permanent", note: "3 awaiting promotion" },
  { layer: "organization", factCount: 126, retention: "permanent" },
  { layer: "agent-private", factCount: 7, retention: "per run", note: "scratch only" },
];

export default function Page() {
  const [selected, setSelected] = React.useState<MemoryLayer | null>("user");
  return (
    <PlaygroundShell
      title="Memory layer overview"
      description="The five memory buckets at a glance — conversation, session, user, organization, and agent-private. Each shows fact count and retention so the buyer can reason about where memory lives."
      breadcrumb={[{ label: "Memory layer overview" }]}
    >
      <Section title="Selectable layers" hint="Click a layer to focus it">
        <MemoryLayerOverview
          layers={LAYERS}
          selectedLayer={selected}
          onSelect={setSelected}
        />
      </Section>
      <Section title="Static (read-only)">
        <MemoryLayerOverview layers={LAYERS} />
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Show fact count and retention per layer so the reader can reason about lifespan.",
            "Pass selectedLayer + onSelect to make layers focusable filters.",
          ]}
          donts={[
            "List individual facts here — this is the bucket-level overview.",
          ]}
          whenToUse="A memory dashboard's at-a-glance view of the five memory layers."
          whenNotToUse="Editing or promoting individual facts — use the memory viewer."
        />
      </Section>

      <Section title="Accessibility" hint="Keyboard & screen reader">
        <A11yNotes
          keyboard={[
            { keys: "Tab", action: "Move focus between selectable layers." },
            { keys: ["Enter", "Space"], action: "Select the focused layer." },
          ]}
          announces={[
            "Selectable layers are buttons exposing aria-pressed for the active state.",
          ]}
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "layers", type: "MemoryLayerStat[]", required: true, description: "Per-layer stats: layer, factCount, retention, optional note." },
            { prop: "selectedLayer", type: "MemoryLayer | null", description: "The focused layer; enables selection styling." },
            { prop: "onSelect", type: "(layer) => void", description: "Fires when a layer is chosen; makes layers interactive." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
