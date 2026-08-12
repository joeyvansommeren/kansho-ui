import {
  CostAttributionRow,
  type CostAttributionEntry,
} from "@/components/control-plane/cost-attribution-row";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const TOTAL = 412.18;

const ENTRIES: CostAttributionEntry[] = [
  {
    id: "1",
    label: "Plan & dispatch",
    detail: "claude-opus-4-7 · 412k tokens · 18 runs",
    initials: "PD",
    kind: "agent",
    tokens: 412000,
    cost: 198.4,
    share: 0.481,
    delta: 0.12,
  },
  {
    id: "2",
    label: "Embedder",
    detail: "voyage-3 · 1.24M tokens · indexer",
    initials: "EM",
    kind: "agent",
    tokens: 1240000,
    cost: 124.8,
    share: 0.303,
    delta: 0.34,
  },
  {
    id: "3",
    label: "M-2014 · Compact audit log",
    detail: "mission · 4 days · 7 contributors",
    initials: "M",
    kind: "mission",
    tokens: 184000,
    cost: 42.6,
    share: 0.103,
    delta: -0.08,
  },
  {
    id: "4",
    label: "postgres.execute",
    detail: "tool · 1,842 calls",
    initials: "PG",
    kind: "tool",
    tokens: 84000,
    cost: 28.18,
    share: 0.068,
    delta: 0.04,
  },
  {
    id: "5",
    label: "Vault rotator",
    detail: "claude-haiku-4-5 · daily",
    initials: "VR",
    kind: "agent",
    tokens: 18000,
    cost: 12.2,
    share: 0.029,
    delta: 0,
  },
  {
    id: "6",
    label: "Audit writer",
    detail: "claude-sonnet-4-6 · 4 postmortems",
    initials: "AW",
    kind: "agent",
    tokens: 88000,
    cost: 6.0,
    share: 0.015,
    delta: -0.21,
  },
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Cost attribution row"
      description="Operator-grade table row for cost attribution. Same shape works whether the subject is an agent, a mission, a tool, a customer, or a project. Carries token spend, dollar spend, share of total, and a period-over-period delta."
      breadcrumb={[{ label: "Cost attribution row" }]}
    >
      <Section title="Attribution table — May 2026 to date">
        <div className="overflow-hidden rounded-xl border border-border-soft bg-surface">
          <header className="grid grid-cols-[24px_1fr_120px_90px_90px] gap-3 border-b border-border-soft bg-surface-hover px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.06em] text-tertiary">
            <span></span>
            <span>Subject</span>
            <span className="text-right">Tokens · share</span>
            <span className="text-right">Spend</span>
            <span className="text-right">vs last 30d</span>
          </header>
          {ENTRIES.map((e) => (
            <CostAttributionRow key={e.id} entry={e} total={TOTAL} />
          ))}
        </div>
      </Section>

      <Section
        title="Narrow container reflow"
        hint="Each row carries its own @container, so below ~30rem the share bar and delta fold under the name (Vitaly 221) with no consumer cooperation. Drag the handle to widen."
      >
        <div className="w-[320px] max-w-full resize-x overflow-auto rounded-xl border border-border-soft bg-surface">
          {ENTRIES.slice(0, 4).map((e) => (
            <CostAttributionRow key={e.id} entry={e} total={TOTAL} />
          ))}
        </div>
      </Section>
    </PlaygroundShell>
  );
}
