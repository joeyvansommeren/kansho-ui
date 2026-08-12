import { PermissionBoundaryInspector } from "@/components/agent-setup/permission-boundary-inspector";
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
      title="Agent permission boundary inspector"
      description="What an agent may read, write, call, deploy, or message externally — and under what scope. The denied / scoped / allowed colour language matches the capability matrix so a buyer learns one vocabulary across the family."
      breadcrumb={[{ label: "Agent permission boundary inspector" }]}
    >
      <Section title="Sandbox runner — restricted">
        <div className="max-w-[520px]">
          <PermissionBoundaryInspector
            agentName="Sandbox runner"
            boundaries={[
              { verb: "read", grant: "allowed", scope: ["fs:/workspace", "repo:read-only"] },
              { verb: "write", grant: "scoped", scope: ["fs:/workspace/tmp"] },
              { verb: "call", grant: "allowed", scope: ["tool:shell", "tool:python"] },
              { verb: "deploy", grant: "denied" },
              { verb: "message-external", grant: "denied" },
            ]}
          />
        </div>
      </Section>

      <Section title="Plan & dispatch — broad">
        <div className="max-w-[520px]">
          <PermissionBoundaryInspector
            agentName="Plan & dispatch"
            boundaries={[
              { verb: "read", grant: "allowed", scope: ["fleet:*"] },
              { verb: "write", grant: "allowed", scope: ["tasks:*", "audit:write"] },
              { verb: "call", grant: "allowed", scope: ["agent:*"] },
              { verb: "deploy", grant: "scoped", scope: ["deploy:staging"] },
              { verb: "message-external", grant: "scoped", scope: ["slack:#ops"] },
            ]}
          />
        </div>
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "List every verb the agent has — read, write, call, deploy, message-external.",
            "Use the allowed / scoped / denied vocabulary shared with the capability matrix.",
            "Show scope so a scoped grant reads as a boundary, not a blank cheque.",
          ]}
          donts={[
            "Rely on grant colour alone — each grant carries an icon and text label.",
            "Invent verbs outside the shared permission vocabulary.",
          ]}
          whenToUse="Reviewing exactly what an agent may do, and under what scope."
          whenNotToUse="Editing permissions — this is a read-only inspector."
        />
      </Section>

      <Section title="Accessibility" hint="Screen reader">
        <A11yNotes
          announces={[
            "Each grant renders an icon plus an allowed / scoped / denied label, so the decision is never colour-only.",
          ]}
          notSupported={[
            "The inspector is read-only — it exposes no interactive controls.",
          ]}
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "agentName", type: "string", required: true, description: "Name of the agent whose boundaries are shown." },
            { prop: "boundaries", type: "PermissionBoundary[]", required: true, description: "Per-verb grants: verb, grant tone, optional scope list." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
