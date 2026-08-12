import { LogTable } from "@/components/surfaces/log-table";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { PropsTable } from "@/components/playground/props-table";
import { UsageNotes } from "@/components/playground/usage-notes";

export default function Page() {
  return (
    <PlaygroundShell
      title="Log table"
      description="Tight, monospace event log surface. Timestamped rows with level pill, source, message, and meta. Designed for operator inspection of long event streams."
      breadcrumb={[{ label: "Log table" }]}
    >
      <Section title="Operator stream" hint="Mixed levels">
        <LogTable
          caption="ops-agent · last 30s"
          entries={[
            { id: "1", ts: "14:02:11.184", level: "info", source: "orchestrator", message: "starting run R-1041", meta: "branch=audit/m-2014" },
            { id: "2", ts: "14:02:11.302", level: "debug", source: "skills", message: "loaded skill review-pr", meta: "v1.4.2" },
            { id: "3", ts: "14:02:12.418", level: "info", source: "tool.shell", message: "executing 'bun run lint'" },
            { id: "4", ts: "14:02:13.077", level: "warn", source: "tool.shell", message: "lint produced 1 warning", meta: "components/agent/skills-picker.tsx" },
            { id: "5", ts: "14:02:13.211", level: "info", source: "tool.shell", message: "exit 0" },
            { id: "6", ts: "14:02:14.002", level: "trace", source: "memory", message: "writing 4 facts to long-term store" },
            { id: "7", ts: "14:02:14.918", level: "error", source: "tool.network", message: "POST https://hooks.example.com/intake — 503", meta: "retry in 4.2s" },
            { id: "8", ts: "14:02:18.114", level: "info", source: "tool.network", message: "POST https://hooks.example.com/intake — 200" },
            { id: "9", ts: "14:02:19.301", level: "info", source: "verify", message: "verification receipt issued", meta: "vk_8a3…" },
            { id: "10", ts: "14:02:20.000", level: "info", source: "orchestrator", message: "run R-1041 paused for approval" },
          ]}
        />
      </Section>

      <Section title="Usage" hint="Guidance">
        <UsageNotes
          dos={[
            "Feed pre-parsed entries with a level so rows carry a text label in addition to colour.",
            "Use density=\"compact\" for long tails of machine output.",
          ]}
          donts={[
            "Colour a row by level alone — the level label carries the meaning.",
            "Use it for interactive tabular data — reach for DataTable.",
          ]}
          whenToUse="Streaming or archived agent / build logs, newest last."
          whenNotToUse="Sortable, selectable, or clickable ledgers — use DataTable."
        />
      </Section>

      <Section title="Props" hint="API reference">
        <PropsTable
          rows={[
            { prop: "entries", type: "LogEntry[]", required: true, description: "Rows: id, ts, level, message, plus optional source and meta." },
            { prop: "density", type: "'comfortable' | 'compact'", default: "'compact'", description: "Row height preset." },
            { prop: "caption", type: "string", description: "Accessible table caption." },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
