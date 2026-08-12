import { Activity, AlertTriangle, Clock, Cpu, Network } from "lucide-react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { StatusCard } from "@/components/surfaces/status-card";

export default function Page() {
  return (
    <PlaygroundShell
      title="Status card"
      description="High-signal at-a-glance card for the state of a single system: orchestrator, region, queue, or service. Carries a tone dot, label, value, and a one-line detail. Warning and danger tones apply a faint surface tint."
      breadcrumb={[{ label: "Status card" }]}
    >
      <Section title="Tone variants" hint="Warning and danger receive a faint tone-tinted surface">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <StatusCard
            label="Database"
            value="Healthy"
            detail="All replicas in sync."
            tone="neutral"
          />
          <StatusCard
            label="Orchestrator"
            value="Online"
            detail="Region eu-west · 1ms heartbeat"
            tone="live"
            icon={Cpu}
          />
          <StatusCard
            label="Inbound queue"
            value="83 pending"
            detail="Throughput within target."
            tone="success"
            icon={Activity}
          />
          <StatusCard
            label="Cost"
            value="$418 / $500"
            detail="Approaching daily cap (84%)."
            tone="warning"
            icon={Clock}
          />
          <StatusCard
            label="Webhook outbox"
            value="Degraded"
            detail="3 failed retries in last 5m."
            tone="danger"
            icon={Network}
          />
        </div>
      </Section>

      <Section title="Card variants">
        <div className="grid gap-3 sm:grid-cols-3">
          <StatusCard
            variant="surface"
            label="Surface (default)"
            value="Running"
            detail="Standard card separation."
            tone="live"
            icon={Cpu}
          />
          <StatusCard
            variant="outline"
            label="Outline"
            value="Caution"
            detail="Hairline border in both modes."
            tone="warning"
            icon={AlertTriangle}
          />
          <StatusCard
            variant="muted"
            label="Muted"
            value="Healthy"
            detail="Muted fill, no border."
            tone="success"
            icon={Activity}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
