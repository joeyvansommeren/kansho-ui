import { AgentIdentityChip } from "@/components/monitor/agent-identity-chip";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { A11yNotes } from "@/components/playground/a11y-notes";

export default function Page() {
  return (
    <PlaygroundShell
      title="Agent identity chip"
      description="The smallest unit of agent identity: who acted, in what role. Used inline in activity feeds, as a card byline, and anywhere an agent needs naming without a full fleet row. The dot variant carries status colour; the avatar variant suits cards and headers."
      breadcrumb={[{ label: "Agent identity chip" }]}
    >
      <Section title="Dot variant" hint="Status-coloured dot — for dense feeds and inline use">
        <div className="flex flex-wrap items-center gap-4">
          <AgentIdentityChip name="Plan & dispatch" role="orchestrator" status="running" />
          <AgentIdentityChip name="Audit writer" role="writer" status="paused" />
          <AgentIdentityChip name="Slack notifier" role="comms" status="error" />
          <AgentIdentityChip name="Embedder" role="indexer" status="success" />
        </div>
      </Section>

      <Section title="Avatar variant" hint="For card bylines and headers">
        <div className="flex flex-wrap items-center gap-4">
          <AgentIdentityChip variant="avatar" name="Plan & dispatch" role="orchestrator" />
          <AgentIdentityChip variant="avatar" name="Source search" role="search" />
          <AgentIdentityChip variant="avatar" name="Vault rotator" role="secops" />
        </div>
      </Section>

      <Section title="Bordered" hint="A self-contained chip for toolbars and filters">
        <div className="flex flex-wrap items-center gap-2">
          <AgentIdentityChip bordered name="Plan & dispatch" role="orchestrator" status="running" />
          <AgentIdentityChip bordered variant="avatar" name="Audit writer" role="writer" />
          <AgentIdentityChip bordered name="Embedder" status="success" />
        </div>
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Use the dot variant inline in dense feeds where status colour matters.",
            "Use the avatar variant for card bylines and headers.",
            "Add bordered when the chip stands alone in a toolbar or filter.",
          ]}
          donts={[
            "Rely on the status dot colour alone — it carries an aria-label twin.",
            "Use it as a full fleet row — reach for the agent registry row.",
          ]}
          whenToUse="Naming who acted, and in what role, at the smallest scale."
          whenNotToUse="Rich agent detail with metrics — use a fleet or registry row."
        />
      </Section>

      <Section title="Accessibility" hint="Screen reader">
        <A11yNotes
          announces={[
            "The dot variant's status dot is a role=img with a text label, so status is never colour-only.",
          ]}
          notSupported={[
            "The chip is presentational — wrap it in a button or link when it needs to be interactive.",
          ]}
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "name", type: "string", required: true, description: "Agent or actor name." },
            { prop: "role", type: "string", description: "Short role or tool type, e.g. orchestrator." },
            { prop: "variant", type: "'dot' | 'avatar'", default: "'dot'", description: "Lead with a status dot or an initials avatar." },
            { prop: "status", type: "StatusType", description: "Colours the leading dot (dot variant only)." },
            { prop: "bordered", type: "boolean", default: "false", description: "Render as a bordered chip rather than bare inline text." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
