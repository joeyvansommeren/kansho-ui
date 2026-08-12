"use client";

import * as React from "react";
import {
  CodeRelevanceAnnotation,
  type CodeRelevanceMention,
} from "@/components/sandbox/code-relevance-annotation";
import {
  PlaygroundShell,
  Section,

} from "@/components/playground/playground-shell";

const AGENT_MENTIONS: CodeRelevanceMention[] = [
  { path: "src/auth/session.ts", line: 6, endLine: 11, snippet: "export async function createSession" },
  { path: "src/auth/jwt.ts", line: 14, snippet: "const secret = getSecret()" },
];

const FAILING_MENTIONS: CodeRelevanceMention[] = [
  { path: "src/auth/session.ts", line: 20, snippet: "return null" },
];

const SEARCH_MENTIONS: CodeRelevanceMention[] = [
  { path: "src/auth/middleware.ts", line: 33, snippet: "verifySession(token)" },
  { path: "src/api/routes.ts", line: 78, snippet: "verifySession(req.headers.authorization)" },
  { path: "tests/auth.test.ts", line: 12, snippet: "verifySession('tampered')" },
];

const MEMORY_MENTIONS: CodeRelevanceMention[] = [
  { path: "src/auth/session.ts", line: 1, snippet: "import { SignJWT, jwtVerify } from 'jose'" },
];

export default function CodeRelevanceAnnotationPage() {
  return (
    <PlaygroundShell
      title="Code relevance annotation"
      description="Inline annotation explaining why a file or span was pulled into the agent's context."
      breadcrumb={[{ label: "Code relevance annotation" }]}
    >
      <Section title="Reasons">
        <div className="flex max-w-md flex-col gap-3">
          <CodeRelevanceAnnotation
            reason="agent-edit"
            title="Session creation refactored"
            detail="Replaced custom HMAC signing with jose SignJWT. Secret now read from env."
            actor="claude-opus-4-7"
            mentions={AGENT_MENTIONS}
          />

          <CodeRelevanceAnnotation
            reason="failing-test"
            title="verifySession returns null on tampered token"
            detail="Expected AuthError to be thrown — catch block silently returns null instead."
            actor="vitest"
            mentions={FAILING_MENTIONS}
          />

          <CodeRelevanceAnnotation
            reason="search-match"
            title="'verifySession' — 3 matches"
            mentions={SEARCH_MENTIONS}
          />

          <CodeRelevanceAnnotation
            reason="memory-reference"
            title="jose library pinned to v5.2.1"
            detail="Pinned after v5.3 introduced breaking changes in key import. Do not upgrade without migration."
            mentions={MEMORY_MENTIONS}
          />

          <CodeRelevanceAnnotation
            reason="lint"
            title="Prefer const assertion over as const"
            mentions={[{ path: "src/auth/session.ts", line: 4, snippet: "const SESSION_TTL = 60 * 60 * 24 * 7" }]}
          />

          <CodeRelevanceAnnotation
            reason="review-comment"
            title="Add rate limiting before verifySession"
            actor="Avery"
            mentions={[{ path: "src/api/routes.ts", line: 78, snippet: "verifySession(req.headers.authorization)" }]}
          />
        </div>
      </Section>

      <Section title="With jump handler">
        <div className="max-w-md">
          <CodeRelevanceAnnotation
            reason="agent-edit"
            title="Session creation refactored"
            actor="claude-opus-4-7"
            mentions={AGENT_MENTIONS}
            onJump={(m) => alert(`Jump to ${m.path}:${m.line}`)}
          />
        </div>
      </Section>

      <Section title="Compact — no detail">
        <div className="flex max-w-md flex-col gap-2">
          <CodeRelevanceAnnotation
            reason="search-match"
            title="'verifySession' — 3 matches"
            mentions={SEARCH_MENTIONS.slice(0, 1)}
          />
          <CodeRelevanceAnnotation
            reason="memory-reference"
            title="jose pinned to v5.2.1"
            mentions={MEMORY_MENTIONS}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
