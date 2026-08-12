"use client";

import {
  MemoryFactCard,
  type MemoryFact,
} from "@/components/memory/memory-fact-card";
import {
  PlaygroundShell,
  Section,
  StateGrid,
} from "@/components/playground/playground-shell";
import type { MemoryState } from "@/components/memory/memory-types";

const BASE: MemoryFact = {
  id: "f-1",
  fact: "Avery prefers one-paragraph postmortems with a checklist of action items, not a table.",
  scope: "user-scoped",
  state: "active",
  owner: "user:avery",
  confidence: 0.94,
  source: "message · 2026-05-12",
  // Real timestamp so "Created" ticks live via <Time>.
  createdAt: new Date(Date.now() - 4 * 24 * 60 * 60_000),
  lastUsedAt: "2h ago",
  expiry: "decays slowly",
  reversible: true,
};

const STATES: MemoryState[] = [
  "candidate",
  "active",
  "historical",
  "conflicted",
  "stale",
  "expired",
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Memory fact card"
      description="The atomic unit of memory. Never a bare fact — always paired with scope, owner, confidence, source, timing, and reversibility, per the memory design rule."
      breadcrumb={[{ label: "Memory fact card" }]}
    >
      <Section title="Full card with controls" hint="Static preview: rollback and delete require host persistence">
        <div className="max-w-[460px]">
          <MemoryFactCard
            fact={BASE}
            onRollback={() => {}}
            onDelete={() => {}}
          />
        </div>
      </Section>

      <Section title="Irreversible (controls hidden)">
        <div className="max-w-[460px]">
          <MemoryFactCard
            fact={{
              ...BASE,
              id: "f-irr",
              fact: "Org compliance baseline: SOC2 evidence is retained for 7 years.",
              scope: "organization-shared",
              owner: "org:policy",
              source: "approval · legal",
              reversible: false,
              confidence: 0.99,
            }}
          />
        </div>
      </Section>

      <Section title="State matrix">
        <StateGrid
          cols={3}
          items={STATES.map((state) => ({
            label: state,
            node: (
              <MemoryFactCard
                className="w-full"
                fact={{
                  ...BASE,
                  id: `f-${state}`,
                  state,
                  confidence:
                    state === "stale" ? 0.42 : state === "conflicted" ? 0.6 : 0.88,
                }}
              />
            ),
          }))}
        />
      </Section>
    </PlaygroundShell>
  );
}
