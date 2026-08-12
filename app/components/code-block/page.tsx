import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";
import { CodeBlock } from "@/components/agent/code-block";

const tsSample = `export async function load(id: string) {
  const row = await db.select().from(runs).where(eq(runs.id, id));
  if (!row) throw new RunNotFoundError(id);
  return row;
}`;

const diff = [
  { kind: "context" as const, text: "function risk(commit: Commit) {" },
  { kind: "remove" as const, text: "  if (commit.files.length === 0) return 'low';" },
  { kind: "add" as const, text: "  if (commit.files.length === 0) return 'doc-only';" },
  { kind: "add" as const, text: "  if (commit.touchesSchema) return 'high';" },
  { kind: "context" as const, text: "  return 'medium';" },
  { kind: "context" as const, text: "}" },
];

const inlineShell = `# rebuild the index after the new event type lands
psql -c "REINDEX INDEX CONCURRENTLY idx_audit_log_event;"`;

export default function CodeBlockPage() {
  return (
    <PlaygroundShell
      title="Code block"
      description="Monospace surface for code, shell, and diffs. Carries an optional filename + language header with copy. Supports line numbers, highlighted lines, and the add/remove diff variant."
      breadcrumb={[
        { label: "Code block" },
      ]}
    >
      <Section title="TypeScript with header and copy">
        <CodeBlock
          filename="lib/runs/load.ts"
          language="ts"
          code={tsSample}
          showLineNumbers
        />
      </Section>

      <Section title="Highlighted lines">
        <CodeBlock
          filename="lib/runs/load.ts"
          language="ts"
          code={tsSample}
          showLineNumbers
          highlightLines={[2, 3]}
        />
      </Section>

      <Section title="Diff variant">
        <CodeBlock filename="lib/risk.ts" language="ts" lines={diff} />
      </Section>

      <Section title="Shell — no line numbers, no filename">
        <CodeBlock language="sh" code={inlineShell} />
      </Section>

      <Section title="Inside an assistant message">
        <div className="max-w-[680px] rounded-lg border border-border-soft bg-surface p-4">
          <div className="mb-2 text-[11px] uppercase tracking-[0.06em] text-tertiary">
            Assistant
          </div>
          <p className="mb-3 text-[13px] leading-[19px] text-primary">
            Here&apos;s the smallest change that fixes it:
          </p>
          <CodeBlock filename="lib/risk.ts" language="ts" lines={diff} />
        </div>
      </Section>

      <Section title="Streamlined chat variant">
        <div className="max-w-[560px] rounded-lg border border-border-soft bg-surface p-3">
          <p className="mb-2 text-[13px] leading-[19px] text-primary">
            For the route handler, the whole cookie write can stay compact:
          </p>
          <CodeBlock
            variant="chat"
            filename="app/api/session/route.ts"
            language="ts"
            code={`response.cookies.set("session", token, {\n  httpOnly: true,\n  sameSite: "lax",\n  secure: true,\n});`}
          />
        </div>
      </Section>

      <Section title="Scrollable with maxHeight">
        <CodeBlock
          filename="long.txt"
          language="txt"
          code={Array.from({ length: 40 }, (_, i) => `line ${i + 1}`).join("\n")}
          showLineNumbers
          maxHeight={180}
        />
      </Section>
    </PlaygroundShell>
  );
}
