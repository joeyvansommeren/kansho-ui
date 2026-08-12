"use client";

import { GeneratedFileCard } from "@/components/sandbox/generated-file-card";
import {
  PlaygroundShell,
  Section,

} from "@/components/playground/playground-shell";

export default function GeneratedFileCardPage() {
  return (
    <PlaygroundShell
      title="Generated file card"
      description="Compact card for a file the agent generated — path, status, and quick actions."
      breadcrumb={[{ label: "Generated file card" }]}
    >
      <Section title="All statuses" hint="Static preview: file actions require host callbacks">
        <div className="flex max-w-lg flex-col gap-2">
          <GeneratedFileCard
            name="session.ts"
            path="src/auth/session.ts"
            size="3.1 KB"
            delta="+48 −12"
            status="ready"
          />
          <GeneratedFileCard
            name="secret.ts"
            path="src/auth/secret.ts"
            size="0.4 KB"
            delta="+8"
            status="ready"
          />
          <GeneratedFileCard
            name="middleware.ts"
            path="src/auth/middleware.ts"
            size="1.8 KB"
            delta="+0 −0"
            status="modified"
          />
          <GeneratedFileCard
            name="schema.sql"
            path="db/migrations/0042_sessions.sql"
            size="2.2 KB"
            delta="+34"
            status="generating"
          />
          <GeneratedFileCard
            name="routes.ts"
            path="src/api/routes.ts"
            status="failed"
            message="Import cycle detected — circular dependency on session.ts"
          />
          <GeneratedFileCard
            name=".env.local"
            path=".env.local"
            status="skipped"
            message="Skipped — file is in .gitignore"
          />
        </div>
      </Section>

      <Section
        title="Error & recovery"
        hint="Static preview: Regenerate requires a host callback and does not create a file here"
      >
        <div className="flex max-w-lg flex-col gap-2">
          <GeneratedFileCard
            name="routes.ts"
            path="src/api/routes.ts"
            status="failed"
            message="Import cycle detected — circular dependency on session.ts"
            onRetry={() => {}}
            onOpen={() => {}}
            onDiff={() => {}}
          />
          <GeneratedFileCard
            name="routes.ts"
            path="src/api/routes.ts"
            status="failed"
            message="Import cycle detected — circular dependency on session.ts"
            onOpen={() => {}}
            onDiff={() => {}}
          />
        </div>
      </Section>

      <Section title="With action buttons" hint="Static preview: Open and Diff require host callbacks">
        <div className="flex max-w-lg flex-col gap-2">
          <GeneratedFileCard
            name="session.ts"
            path="src/auth/session.ts"
            size="3.1 KB"
            delta="+48 −12"
            status="ready"
            onOpen={() => {}}
            onDiff={() => {}}
          />
          <GeneratedFileCard
            name="schema.sql"
            path="db/migrations/0042_sessions.sql"
            size="2.2 KB"
            delta="+34"
            status="ready"
            onOpen={() => {}}
            onDiff={() => {}}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
