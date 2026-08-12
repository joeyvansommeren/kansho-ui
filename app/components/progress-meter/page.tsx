import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";
import { ProgressMeter } from "@/components/agent/progress-meter";

export default function ProgressMeterPage() {
  return (
    <PlaygroundShell
      title="Progress / usage meter"
      description="Quantifies a budget, quota, or resource. Threshold ticks shift the bar tone when usage crosses them — the meter speaks before the agent asks for more headroom."
      breadcrumb={[{ label: "Progress meter" }]}
    >
      <Section title="Budget tracking" hint="Auto-tints at warning/danger thresholds">
        <div className="grid gap-6 sm:grid-cols-2">
          <ProgressMeter
            label="Tokens this run"
            value={48_120}
            max={200_000}
            thresholds={{ warning: 0.75, danger: 0.9 }}
            hint="Safely under budget."
          />
          <ProgressMeter
            label="Daily spend"
            value={4.21}
            max={5}
            unit="USD"
            format={(n) => `$${n.toFixed(2)}`}
            thresholds={{ warning: 0.7, danger: 0.9 }}
            hint="Crossing the warning threshold — review before next run."
          />
          <ProgressMeter
            label="Concurrent tool calls"
            value={9}
            max={10}
            thresholds={{ warning: 0.6, danger: 0.85 }}
            hint="One slot remaining."
          />
          <ProgressMeter
            label="Vector store entries"
            value={210_400}
            max={250_000}
            thresholds={{ warning: 0.8, danger: 0.95 }}
            hint="Compaction recommended at 95%."
          />
        </div>
      </Section>

      <Section title="Tones — manual override">
        <StateGrid
          cols={2}
          items={[
            {
              label: "neutral",
              node: (
                <ProgressMeter
                  label="Disk used"
                  value={120}
                  max={500}
                  unit="GB"
                  tone="neutral"
                  className="w-full"
                />
              ),
            },
            {
              label: "accent",
              node: (
                <ProgressMeter
                  label="Active runs"
                  value={3}
                  max={8}
                  tone="accent"
                  className="w-full"
                />
              ),
            },
            {
              label: "success",
              node: (
                <ProgressMeter
                  label="Tests passing"
                  value={142}
                  max={142}
                  tone="success"
                  className="w-full"
                />
              ),
            },
            {
              label: "warning",
              node: (
                <ProgressMeter
                  label="Memory pressure"
                  value={7.4}
                  max={8}
                  unit="GB"
                  format={(n) => n.toFixed(1)}
                  tone="warning"
                  className="w-full"
                />
              ),
            },
            {
              label: "danger",
              node: (
                <ProgressMeter
                  label="Rate-limit window"
                  value={950}
                  max={1000}
                  tone="danger"
                  hint="Throttling within 30s if usage continues."
                  className="w-full"
                />
              ),
            },
            {
              label: "small",
              node: (
                <ProgressMeter
                  label="Step progress"
                  value={4}
                  max={9}
                  tone="accent"
                  size="sm"
                  className="w-full"
                />
              ),
            },
          ]}
        />
      </Section>

      <Section title="Stacked in a budget panel">
        <div className="max-w-[420px] rounded-lg border border-border-soft bg-surface p-4">
          <div className="mb-3 text-[12px] font-medium text-primary">
            Run budget
          </div>
          <div className="space-y-4">
            <ProgressMeter
              label="Tokens"
              value={48_120}
              max={200_000}
              thresholds={{ warning: 0.75, danger: 0.9 }}
            />
            <ProgressMeter
              label="Cost"
              value={0.94}
              max={2}
              unit="USD"
              format={(n) => `$${n.toFixed(2)}`}
              thresholds={{ warning: 0.7, danger: 0.9 }}
            />
            <ProgressMeter
              label="Tool calls"
              value={14}
              max={50}
              thresholds={{ warning: 0.6, danger: 0.85 }}
            />
            <ProgressMeter
              label="Wall time"
              value={184}
              max={600}
              unit="s"
              thresholds={{ warning: 0.75, danger: 0.95 }}
            />
          </div>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
