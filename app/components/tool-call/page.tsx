"use client";

import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";
import { ToolCallCard } from "@/components/agent/tool-call-card";

export default function ToolCallPage() {
  return (
    <PlaygroundShell
      title="Tool call card"
      description="A single tool invocation in collapsed or expanded form. Status, scope, cost, and duration sit on the header row; payloads expand below."
      breadcrumb={[{ label: "Tool call" }]}
    >
      <Section
        title="Row variant"
        hint="Collapsed single line; click to expand to a bordered detail box"
      >
        <div className="flex flex-col gap-1">
          <ToolCallCard
            variant="row"
            toolName="Explored"
            summary="2 read · 1 grep"
            status="success"
            durationMs={1840}
            input={{ files: ["lib/audit.ts", "lib/risk.ts"], grep: "flushBatch" }}
            output="Found the batched writer in lib/audit.ts:42."
          />
          <ToolCallCard
            variant="row"
            toolName="Read"
            summary="lib/utils.ts"
            status="success"
            durationMs={120}
            input={{ path: "lib/utils.ts" }}
            output="export function cn(...inputs) { … }"
          />
          <ToolCallCard
            variant="row"
            toolName="Bash"
            summary="bun run test — failed"
            status="error"
            durationMs={4200}
            output="1 test failed: audit writer flush"
          />
        </div>
      </Section>

      <Section title="Status matrix — collapsed">
        <div className="flex flex-col gap-2">
          <ToolCallCard
            toolName="filesystem.read"
            status="pending"
            scope="read"
            durationMs={0}
          />
          <ToolCallCard
            toolName="github.search_repos"
            status="running"
            scope="network"
            tokens={1240}
          />
          <ToolCallCard
            toolName="stripe.list_invoices"
            status="success"
            scope="network"
            durationMs={842}
            tokens={3120}
            cost={0.04}
          />
          <ToolCallCard
            toolName="postgres.query"
            status="error"
            scope="write"
            durationMs={4210}
            tokens={520}
          />
          <ToolCallCard
            toolName="email.send"
            status="paused"
            scope="external"
            durationMs={0}
          />
        </div>
      </Section>

      <Section title="Expanded — success" hint="Click the header to collapse">
        <ToolCallCard
          toolName="filesystem.read"
          status="success"
          scope="read"
          durationMs={142}
          tokens={812}
          defaultOpen
          input={{ path: "/repo/app/page.tsx" }}
          output={
            'import Link from "next/link";\n\nexport default function Home() {\n  return <main>…</main>;\n}'
          }
        />
      </Section>

      <Section title="Expanded — error">
        <ToolCallCard
          toolName="postgres.query"
          status="error"
          scope="write"
          durationMs={4210}
          defaultOpen
          input={{
            statement: "UPDATE invoices SET status = 'paid' WHERE id = $1",
            params: ["inv_31KdA"],
          }}
          output={
            "error: permission denied for table invoices\n  at Connection.parseE (pg/lib/connection.js:614:13)"
          }
        />
      </Section>

      <Section
        title="Error & recovery"
        hint="Static preview: onRetry exposes Retry tool in place; without it, the error is a dead end"
      >
        <div className="flex flex-col gap-2">
          <ToolCallCard
            toolName="postgres.query"
            status="error"
            scope="write"
            durationMs={4210}
            defaultOpen
            output="error: permission denied for table invoices"
            onRetry={() => {}}
          />
          <ToolCallCard
            toolName="postgres.query"
            status="error"
            scope="write"
            durationMs={4210}
            defaultOpen
            output="error: permission denied for table invoices"
          />
        </div>
      </Section>

      <Section title="Grid layout — useful when multiple agents fan out">
        <StateGrid
          cols={2}
          items={[
            { label: "Agent: researcher", node: (
              <ToolCallCard
                toolName="web.search"
                status="success"
                durationMs={1240}
                tokens={2100}
                cost={0.02}
                className="w-full"
              />
            ) },
            { label: "Agent: code-writer", node: (
              <ToolCallCard
                toolName="filesystem.write"
                status="running"
                scope="write"
                tokens={620}
                className="w-full"
              />
            ) },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
