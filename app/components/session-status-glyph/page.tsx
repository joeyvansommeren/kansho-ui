import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";
import { A11yNotes } from "@/components/playground/a11y-notes";
import {
  SESSION_STATUS_LABEL,
  SessionStatusGlyph,
} from "@/components/workspace/session-status-glyph";
import type { SessionLifecycle } from "@/components/workspace/workspace-types";

const STATUSES: SessionLifecycle[] = [
  "recent",
  "running",
  "failed",
  "archived",
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Session status glyph"
      description="A small status glyph for a launcher session row. Recent, running, failed, and archived map onto StatusDot; pinned rows replace that lifecycle dot with an accent pin."
      breadcrumb={[{ label: "Session status glyph" }]}
    >
      <Section title="Lifecycle states" hint="recent · running · failed · archived">
        <div className="flex flex-wrap gap-6 rounded-xl border border-border-soft bg-surface p-6">
          {STATUSES.map((status) => (
            <div key={status} className="flex flex-col items-center gap-2">
              <SessionStatusGlyph status={status} />
              <span className="text-[11px] text-tertiary">
                {SESSION_STATUS_LABEL[status]}
              </span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Pinned" hint="The accent pin replaces the lifecycle dot">
        <div className="flex flex-wrap gap-6 rounded-xl border border-border-soft bg-surface p-6">
          <div className="flex flex-col items-center gap-2">
            <SessionStatusGlyph status="recent" pinned />
            <span className="text-[11px] text-tertiary">Pinned</span>
          </div>
        </div>
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Use it as the leading glyph on a launcher session row.",
            "Use pinned when the pin should replace the lifecycle dot in this compact slot.",
          ]}
          donts={[
            "Rely on the glyph colour alone — it carries an aria-label twin.",
            "Reuse it for agent run status — that is the agent status glyph.",
          ]}
          whenToUse="A compact lifecycle indicator on a session list row."
          whenNotToUse="Agent run or tool status — use the shared status glyph."
        />
      </Section>

      <Section title="Accessibility" hint="Screen reader">
        <A11yNotes
          announces={[
            "The glyph is a role=img with an aria-label naming the lifecycle state.",
            "The pinned adornment is announced as \"Pinned\".",
          ]}
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "status", type: "SessionLifecycle", required: true, description: "recent | running | failed | archived." },
            { prop: "pinned", type: "boolean", default: "false", description: "Replace the lifecycle dot with an accent pin glyph." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
