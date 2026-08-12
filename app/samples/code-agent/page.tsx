"use client";

import * as React from "react";
import { Section } from "@/components/playground/playground-shell";
import { DemoShell } from "@/components/playground/demo-shell";
import { FileTree, type FileNode } from "@/components/sandbox/file-tree";
import { CodeEditorPane, type EditorLine } from "@/components/sandbox/code-editor-pane";
import { CodeRelevanceAnnotation, type CodeRelevanceMention } from "@/components/sandbox/code-relevance-annotation";
import { DiffView, type DiffFile } from "@/components/sandbox/diff-view";
import { Terminal, type TerminalLine } from "@/components/sandbox/terminal";
import { GeneratedFileCard } from "@/components/sandbox/generated-file-card";
import { TestResultCard, type TestCase } from "@/components/sandbox/test-result-card";
import { RunSummaryCard } from "@/components/sandbox/run-summary-card";
import { HumanApprovalCard } from "@/components/agent/human-approval-card";
import type { SandboxTab } from "@/components/sandbox/tab-strip";

const TREE_NODES: FileNode[] = [
  {
    id: "src",
    name: "src",
    kind: "folder",
    defaultOpen: true,
    children: [
      {
        id: "auth",
        name: "auth",
        kind: "folder",
        defaultOpen: true,
        children: [
          { id: "session", name: "session.ts", kind: "file", language: "ts", badge: "modified", hint: "+48 −12" },
          { id: "secret", name: "secret.ts", kind: "file", language: "ts", badge: "added" },
          { id: "jwt", name: "jwt.ts", kind: "file", language: "ts" },
        ],
      },
      { id: "types", name: "types.ts", kind: "file", language: "ts" },
    ],
  },
  {
    id: "tests",
    name: "tests",
    kind: "folder",
    children: [
      { id: "auth-test", name: "auth.test.ts", kind: "file", language: "ts", badge: "modified" },
    ],
  },
  { id: "pkg", name: "package.json", kind: "file", language: "json", badge: "modified" },
];

const EDITOR_TABS: SandboxTab[] = [
  { id: "session", label: "session.ts", path: "src/auth/session.ts", badge: { label: "Agent", tone: "accent" }, dirty: true },
  { id: "secret", label: "secret.ts", badge: { label: "New", tone: "success" } },
  { id: "auth-test", label: "auth.test.ts", dirty: true },
];

const EDITOR_LINES: EditorLine[] = [
  { text: "import { SignJWT, jwtVerify } from 'jose';" },
  { text: "import { nanoid } from 'nanoid';" },
  { text: "import { getSecret } from './secret';" },
  { text: "" },
  { text: "const SESSION_TTL = 60 * 60 * 24 * 7;" },
  { text: "" },
  { text: "export async function createSession(userId: string) {", agentEdit: true },
  { text: "  const sessionId = nanoid();", agentEdit: true },
  { text: "  const token = await new SignJWT({ sub: userId, sid: sessionId })", agentEdit: true },
  { text: "    .setProtectedHeader({ alg: 'HS256' })", agentEdit: true },
  { text: "    .setExpirationTime(SESSION_TTL + 's')", agentEdit: true },
  { text: "    .sign(getSecret());", agentEdit: true },
  { text: "  return { sessionId, token };" },
  { text: "}" },
  { text: "" },
  { text: "export async function verifySession(token: string) {" },
  { text: "  try {" },
  { text: "    const { payload } = await jwtVerify(token, getSecret());" },
  { text: "    return payload;" },
  { text: "  } catch {" },
  { text: "    return null;", failing: true, annotation: { kind: "error", message: "verifySession should throw AuthError, not return null" } },
  { text: "  }" },
  { text: "}" },
];

const ANNOTATION_MENTIONS: CodeRelevanceMention[] = [
  { path: "src/auth/session.ts", line: 7, endLine: 12, snippet: "createSession — replaced HMAC with jose SignJWT" },
  { path: "src/auth/secret.ts", line: 1, endLine: 8, snippet: "new file — symmetric key from env" },
];

const DIFF_FILES: DiffFile[] = [
  {
    path: "package.json",
    stat: "+1 −0",
    lines: [
      { kind: "hunk", text: "@@ -8,5 +8,6 @@" },
      { kind: "unchanged", text: '  "dependencies": {', lineOld: 8, lineNew: 8 },
      { kind: "added", text: '    "jose": "^5.2.1",', lineNew: 9 },
      { kind: "unchanged", text: '    "nanoid": "^5.0.7"', lineOld: 9, lineNew: 10 },
      { kind: "unchanged", text: "  }", lineOld: 10, lineNew: 11 },
    ],
  },
];

const TERMINAL_LINES: TerminalLine[] = [
  { kind: "system", text: "▶  bun run test", timestamp: "14:16:22" },
  { kind: "stdout", text: "" },
  { kind: "stdout", text: " PASS  tests/auth.test.ts", timestamp: "14:16:23" },
  { kind: "stdout", text: "   ✓ createSession returns a signed JWT (48ms)" },
  { kind: "stdout", text: "   ✓ verifySession accepts a valid token (12ms)" },
  { kind: "stdout", text: "   ✗ verifySession throws on tampered token (8ms)" },
  { kind: "stdout", text: "" },
  { kind: "stderr", text: "  Expected: AuthError" },
  { kind: "stderr", text: "  Received: null" },
  { kind: "system", text: "Tests: 1 failed, 2 passed — 68ms", timestamp: "14:16:23" },
];

const TEST_CASES: TestCase[] = [
  { name: "createSession returns a signed JWT", suite: "createSession", status: "pass", duration: 48 },
  { name: "verifySession accepts a valid token", suite: "verifySession", status: "pass", duration: 12 },
  { name: "verifySession throws on tampered token", suite: "verifySession", status: "fail", duration: 8, failureDetail: "Expected: AuthError\nReceived: null\n\n  at verifySession (src/auth/session.ts:21:5)" },
];

export default function CodeAgentPage() {
  const [activeTab, setActiveTab] = React.useState("session");

  return (
    <DemoShell
      active="code"
      breadcrumb={[{ label: "Code" }, { label: "auth refactor" }]}
      title="Code Agent — msn-0091 / auth refactor"
      wide
    >
      <div className="grid gap-6 lg:grid-cols-[220px_1fr_320px]">
        {/* file tree */}
        <div className="flex flex-col gap-4">
          <FileTree
            nodes={TREE_NODES}
            selectedId={activeTab}
            onSelect={setActiveTab}
            density="compact"
          />
          <div className="flex flex-col gap-1.5">
            <GeneratedFileCard name="session.ts" path="src/auth/session.ts" size="3.1 KB" delta="+48 −12" status="ready" />
            <GeneratedFileCard name="secret.ts" path="src/auth/secret.ts" size="0.4 KB" delta="+8" status="ready" />
            <GeneratedFileCard name="package.json" size="0.8 KB" delta="+1" status="modified" />
          </div>
        </div>

        {/* main editor + diffs */}
        <div className="flex flex-col gap-4">
          <CodeEditorPane
            tabs={EDITOR_TABS}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            lines={EDITOR_LINES}
            language="typescript"
            path="src/auth/session.ts"
            cursor={{ line: 21, col: 12 }}
            status={{ ok: false, message: "1 failing test" }}
          />

          <Section title="Agent edits">
            <CodeRelevanceAnnotation
              reason="agent-edit"
              title="Session creation replaced — HMAC → jose SignJWT"
              detail="Rewrote createSession to use jose.SignJWT with HS256. Secret now read from process.env.SESSION_SECRET via getSecret()."
              actor="code-agent"
              mentions={ANNOTATION_MENTIONS}
            />
          </Section>

          <DiffView files={DIFF_FILES} />

          <Terminal title="Test" lines={TERMINAL_LINES} maxHeight="200px" />
        </div>

        {/* right: test results + paused */}
        <div className="flex flex-col gap-4">
          <HumanApprovalCard
            agent={{ name: "code-agent", initials: "CA" }}
            action="Propagate AuthError from verifySession"
            summary="verifySession currently returns null on failure. Fix: throw AuthError so callers can distinguish expired sessions from tampered tokens."
            urgency="low"
            staticPreview
          />

          <TestResultCard
            suiteName="tests/auth.test.ts"
            tests={TEST_CASES}
            duration={68}
          />

          <RunSummaryCard
            runId="run_01hwf4m8kj2nqp7r"
            outcome="failed"
            duration="0m 48s"
            spend="$0.14"
            totalTests={3}
            passedTests={2}
            failedTests={1}
            receiptId="rcpt_9f3kzq"
          />
        </div>
      </div>
    </DemoShell>
  );
}
