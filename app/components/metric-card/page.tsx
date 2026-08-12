import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { MetricCard } from "@/components/surfaces/metric-card";

export default function Page() {
  return (
    <PlaygroundShell
      title="Metric card"
      description="Unified metric tile — renders a single KPI with optional delta, trend chart, and legend. Replaces the former Stat card and Analytics card."
      breadcrumb={[{ label: "Metric card" }]}
    >
      <Section title="Compact stat row" hint="Cloudflare-style dense KPI tiles">
        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {["Reasoning", "Tools", "Memory", "Network", "Skills", "Verify"].map(
            (label, i) => (
              <MetricCard
                key={label}
                density="compact"
                label={label}
                value={(120 + i * 17).toString()}
                delta={i % 2 === 0 ? 4.2 : -2.1}
              />
            ),
          )}
        </div>
      </Section>

      <Section title="Default grid">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Active runs" value="42" delta={12.4} deltaLabel="vs last hour" />
          <MetricCard
            label="Tokens / hour"
            value="1.21M"
            delta={-3.2}
            deltaLabel="vs last hour"
            series={[12, 9, 14, 11, 17, 15, 13, 22, 16, 18, 21, 24]}
          />
          <MetricCard
            label="Spend today"
            value="$418"
            unit="of $500"
            delta={5.7}
            deltaLabel="approaching cap"
            invertDelta
          />
          <MetricCard
            label="Tool errors"
            value="2.1"
            unit="%"
            delta={-18.3}
            deltaLabel="last 24h"
            invertDelta
          />
        </div>
      </Section>

      <Section title="Featured panel with legend">
        <div className="max-w-md">
          <MetricCard
            label="Runs per hour"
            value="142"
            unit="last 24h"
            delta={8.4}
            deltaLabel="vs prior day"
            series={[14, 18, 22, 19, 25, 28, 27, 34, 38, 41, 39, 44, 47, 52, 49, 54, 58, 61, 60, 64, 71, 68, 72, 78]}
            tone="accent"
            legend={[
              { label: "p50", value: "5.2s" },
              { label: "p95", value: "12.1s" },
              { label: "errors", value: "0.6%" },
            ]}
          />
        </div>
      </Section>

      <Section title="Tone variants with trends">
        <div className="grid gap-3 lg:grid-cols-2">
          <MetricCard
            label="Token spend"
            value="$1,824"
            unit="last 24h"
            delta={-4.1}
            deltaLabel="vs prior day"
            invertDelta
            series={[80, 74, 71, 68, 70, 65, 62, 58, 55, 52, 50, 48, 47, 50, 53, 56, 51, 47, 44, 42, 41, 40, 38, 36]}
            tone="success"
          />
          <MetricCard
            label="Tool calls"
            value="9,318"
            unit="last 24h"
            delta={12.6}
            series={[12, 14, 11, 16, 19, 18, 22, 24, 27, 26, 31, 33, 36, 35, 39, 42, 44, 46, 50, 53, 55, 58, 61, 65]}
            tone="accent"
            trendVariant="bar"
          />
          <MetricCard
            label="Failed approvals"
            value="6"
            unit="last 24h"
            delta={50}
            deltaLabel="vs prior day"
            invertDelta
            series={[0, 0, 1, 0, 1, 2, 1, 3, 2, 4, 5, 3, 4, 5, 5, 4, 6, 5, 6, 5, 6, 6, 6, 6]}
            tone="danger"
            trendVariant="line"
          />
          <MetricCard
            label="Latency"
            value="82ms"
            unit="p95"
            delta={-12.3}
            series={[120, 115, 110, 105, 100, 98, 95, 90, 88, 85, 84, 82]}
            tone="warning"
          />
        </div>
      </Section>

      <Section title="Flat / zero series" hint="A flat series renders a visible baseline, not a blank">
        <div className="grid gap-3 sm:grid-cols-2">
          <MetricCard
            label="Errors today"
            value="0"
            series={[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]}
            tone="success"
          />
          <MetricCard
            label="Constant load"
            value="50"
            unit="req/s"
            series={[50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50]}
            tone="accent"
          />
        </div>
      </Section>

      <Section title="No trend" hint="Plain stat tile — no series prop">
        <div className="grid gap-3 sm:grid-cols-3">
          <MetricCard label="Agents online" value="2" hint="1 idle" />
          <MetricCard label="Completed today" value="3" hint="0 failed" />
          <MetricCard label="Total spend" value="$1.31" deltaLabel="+$0.04/min" />
        </div>
      </Section>

      <Section title="Card variants">
        <div className="grid gap-3 sm:grid-cols-3">
          <MetricCard variant="surface" label="Surface (default)" value="42" delta={2.1} />
          <MetricCard variant="outline" label="Outline" value="42" delta={2.1} />
          <MetricCard variant="muted" label="Muted" value="42" delta={2.1} />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
