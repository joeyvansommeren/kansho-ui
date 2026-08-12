"use client";

import { TestResultCard, type TestCase } from "@/components/sandbox/test-result-card";
import {
  PlaygroundShell,
  Section,

} from "@/components/playground/playground-shell";

const AUTH_TESTS: TestCase[] = [
  {
    name: "returns a signed JWT",
    suite: "createSession",
    status: "pass",
    duration: 48,
  },
  {
    name: "validates a good token",
    suite: "verifySession",
    status: "pass",
    duration: 12,
  },
  {
    name: "returns null on tampered token",
    suite: "verifySession",
    status: "fail",
    duration: 8,
    failureDetail:
      "Expected: AuthError\nReceived: null\n\n  at verifySession (src/auth/session.ts:20:5)\n  at Object.<anonymous> (tests/auth.test.ts:31:22)",
  },
];

const MIGRATION_TESTS: TestCase[] = [
  { name: "sessions table created", suite: "0042_sessions", status: "pass", duration: 120 },
  { name: "foreign key to users", suite: "0042_sessions", status: "pass", duration: 95 },
  { name: "index on expires_at", suite: "0042_sessions", status: "skip", duration: 0 },
];

const ALL_PASS: TestCase[] = [
  { name: "renders without errors", suite: "LoginForm", status: "pass", duration: 32 },
  { name: "shows validation error on empty email", suite: "LoginForm", status: "pass", duration: 18 },
  { name: "calls onSubmit with trimmed values", suite: "LoginForm", status: "pass", duration: 24 },
];

export default function TestResultCardPage() {
  return (
    <PlaygroundShell
      title="Test result card"
      description="Suite-level test results with expandable failures and per-test timing."
      breadcrumb={[{ label: "Test result card" }]}
    >
      <Section title="Suite with one failure (expandable)">
        <TestResultCard
          suiteName="tests/auth.test.ts"
          tests={AUTH_TESTS}
          duration={68}
          className="max-w-lg"
        />
      </Section>

      <Section title="Suite with skipped test">
        <TestResultCard
          suiteName="tests/migration.test.ts"
          tests={MIGRATION_TESTS}
          duration={215}
          className="max-w-lg"
        />
      </Section>

      <Section
        title="Error & recovery"
        hint="Static preview: suite and per-test Re-run require host callbacks"
      >
        <div className="flex max-w-lg flex-col gap-3">
          <TestResultCard
            suiteName="tests/auth.test.ts — with onRerun"
            tests={AUTH_TESTS}
            duration={68}
            onRerun={() => {}}
          />
          <TestResultCard
            suiteName="tests/auth.test.ts — without onRerun"
            tests={AUTH_TESTS}
            duration={68}
          />
        </div>
      </Section>

      <Section title="All pass">
        <TestResultCard
          suiteName="tests/login-form.test.tsx"
          tests={ALL_PASS}
          duration={74}
          className="max-w-lg"
        />
      </Section>
    </PlaygroundShell>
  );
}
