"use client";

import * as React from "react";
import { CodeEditorPane, type EditorLine } from "@/components/sandbox/code-editor-pane";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";
import type { SandboxTab } from "@/components/sandbox/tab-strip";

const TABS: SandboxTab[] = [
  { id: "session", label: "session.ts", path: "src/auth/session.ts", badge: { label: "Agent", tone: "accent" } },
  { id: "jwt", label: "jwt.ts", dirty: true },
  { id: "middleware", label: "middleware.ts", badge: { label: "New", tone: "success" } },
];

const LINES: EditorLine[] = [
  { text: "import { SignJWT, jwtVerify } from 'jose';" },
  { text: "import { nanoid } from 'nanoid';" },
  { text: "" },
  { text: "const SESSION_TTL = 60 * 60 * 24 * 7; // 7 days" },
  { text: "" },
  { text: "export async function createSession(userId: string) {", agentEdit: true },
  { text: "  const sessionId = nanoid();", agentEdit: true },
  { text: "  const token = await new SignJWT({ sub: userId, sid: sessionId })", agentEdit: true },
  { text: "    .setProtectedHeader({ alg: 'HS256' })", agentEdit: true },
  { text: "    .setExpirationTime(SESSION_TTL + 's')", agentEdit: true },
  { text: "    .sign(getSecret());", agentEdit: true, annotation: { kind: "agent", message: "getSecret() now reads from process.env.SESSION_SECRET" } },
  { text: "  return { sessionId, token };" },
  { text: "}" },
  { text: "" },
  { text: "export async function verifySession(token: string) {" },
  { text: "  try {" },
  { text: "    const { payload } = await jwtVerify(token, getSecret());" },
  { text: "    return payload;" },
  { text: "  } catch {" },
  { text: "    return null;", failing: true, annotation: { kind: "error", message: "AuthService > verifySession > returns null on tampered token" } },
  { text: "  }" },
  { text: "}" },
];

const DIFF_TABS: SandboxTab[] = [
  { id: "schema", label: "schema.sql", badge: { label: "Modified", tone: "warning" } },
];

const DIFF_LINES: EditorLine[] = [
  { text: "CREATE TABLE users (" },
  { text: "  id          UUID PRIMARY KEY DEFAULT gen_random_uuid()," },
  { text: "  email       TEXT NOT NULL UNIQUE," },
  { text: "  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()," },
  { text: "  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()", agentEdit: true },
  { text: "  -- sessions are now tracked in a separate table", agentEdit: true, annotation: { kind: "info", message: "Referencing new sessions table — see 0042_sessions.sql" } },
  { text: ");" },
];

export default function CodeEditorPanePage() {
  const [activeTab, setActiveTab] = React.useState("session");

  return (
    <PlaygroundShell
      title="Code editor pane"
      description="Tabbed read-only editor surface where agent edits and failing-test annotations land."
      breadcrumb={[{ label: "Code editor pane" }]}
    >
      <Section title="Agent edits + failing test annotations" hint="Static preview: New tab does not open a host file">
        <CodeEditorPane
          tabs={TABS}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onCloseTab={(id) => {
            if (id !== "session") setActiveTab("session");
          }}
          onNewTab={() => {}}
          lines={LINES}
          language="typescript"
          path="src/auth/session.ts"
          cursor={{ line: 11, col: 18 }}
          status={{ ok: false, message: "1 failing test" }}
        />
      </Section>

      <Section title="SQL with info annotation" hint="Static preview: this specimen does not change the active host file">
        <CodeEditorPane
          tabs={DIFF_TABS}
          activeTab="schema"
          onSelectTab={() => {}}
          lines={DIFF_LINES}
          language="sql"
          path="db/migrations/0041_users.sql"
          cursor={{ line: 5, col: 3 }}
          status={{ ok: true, message: "No diagnostics" }}
        />
      </Section>
    </PlaygroundShell>
  );
}
