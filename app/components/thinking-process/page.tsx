"use client";

import {
  PlaygroundShell,
  Section,
  StateGrid,
} from "@/components/playground/playground-shell";
import { MarkdownBlock } from "@/components/agent/markdown-block";
import {
  ThinkingInlinePill,
  ThinkingProcess,
} from "@/components/agent/thinking-process";

const SEARCH_STEPS = [
  {
    id: "plan",
    title: "Plan source search",
    kind: "planning" as const,
    status: "complete" as const,
    detail: "Limit to official docs and repository files before drafting the response.",
    elapsed: "0.4s",
  },
  {
    id: "search",
    title: "Search official sources",
    kind: "searching" as const,
    status: "running" as const,
    detail: "Querying authentication and storage guidance for the current stack.",
    meta: "jwt cookie storage",
    elapsed: "1.7s",
    sources: [
      {
        title: "Route Handlers",
        domain: "nextjs.org",
        status: "complete" as const,
      },
      {
        title: "Cookie storage guidance",
        domain: "developer.mozilla.org",
        status: "running" as const,
      },
      {
        title: "Session management cheatsheet",
        domain: "owasp.org",
        status: "queued" as const,
      },
    ],
  },
  {
    id: "read",
    title: "Read local auth helper",
    kind: "reading" as const,
    status: "queued" as const,
    detail: "Waiting to inspect the existing session helper before proposing code.",
  },
];

const COMPLETE_STEPS = [
  {
    id: "plan",
    title: "Plan",
    kind: "planning" as const,
    status: "complete" as const,
    detail: "Identify storage, transport, and refresh-token boundaries.",
    elapsed: "0.5s",
  },
  {
    id: "tool",
    title: "Inspect route handler",
    kind: "tool" as const,
    status: "complete" as const,
    detail: "Read app/api/session/route.ts and checked cookie flags.",
    meta: "read_file",
    elapsed: "1.2s",
  },
  {
    id: "verify",
    title: "Verify recommendation",
    kind: "verification" as const,
    status: "complete" as const,
    detail: "Confirmed the answer should recommend an HttpOnly Secure cookie.",
    elapsed: "0.8s",
  },
];

const INSPECTOR_STEPS = [
  {
    id: "memory",
    title: "Retrieve relevant memory",
    kind: "memory" as const,
    status: "complete" as const,
    detail: "Found one user-scoped preference and one project-scoped constraint.",
    meta: "2 memories",
    elapsed: "0.9s",
  },
  {
    id: "tool",
    title: "Run local check",
    kind: "tool" as const,
    status: "running" as const,
    detail: "Executing lint on the changed agent component files.",
    meta: "bun run lint",
    elapsed: "4.1s",
  },
  {
    id: "blocked",
    title: "External preview blocked",
    kind: "blocked" as const,
    status: "blocked" as const,
    detail: "The existing dev server lock must be cleared before browser capture.",
    meta: "PID 11159",
    elapsed: "—",
  },
];

const SOURCE_LIST_DONE = [
  {
    id: "search",
    title: "Searched official sources",
    kind: "searching" as const,
    status: "complete" as const,
    meta: "jwt cookie storage",
    elapsed: "2.3s",
    sources: [
      {
        title: "Route Handlers",
        domain: "nextjs.org",
        status: "complete" as const,
        url: "https://nextjs.org",
      },
      {
        title: "Cookie storage guidance",
        domain: "developer.mozilla.org",
        status: "complete" as const,
        url: "https://developer.mozilla.org",
      },
      {
        title: "Session management cheatsheet",
        domain: "owasp.org",
        status: "complete" as const,
        url: "https://owasp.org",
      },
    ],
  },
];

const SOURCE_LIST_MIXED = [
  {
    id: "search",
    title: "Searching official sources",
    kind: "searching" as const,
    status: "running" as const,
    meta: "jwt cookie storage",
    elapsed: "1.4s",
    sources: [
      { title: "Route Handlers", domain: "nextjs.org", status: "complete" as const },
      {
        title: "Cookie storage guidance",
        domain: "developer.mozilla.org",
        status: "running" as const,
      },
      {
        title: "Session management cheatsheet",
        domain: "owasp.org",
        status: "queued" as const,
      },
    ],
  },
];

const TOOL_ACTIVITY_STEPS = [
  {
    id: "tool",
    title: "Run repository search",
    kind: "tool" as const,
    status: "running" as const,
    meta: "grep",
    args: 'rg "session" --type ts -l',
    detail: "Locating session helpers before editing the route handler.",
    elapsed: "3.6s",
    onStop: () => undefined,
  },
];

const TIMELINE_STEPS = [
  {
    id: "plan",
    title: "Plan approach",
    kind: "planning" as const,
    status: "complete" as const,
    detail: "Outline storage, transport, and refresh-token boundaries.",
    elapsed: "0.4s",
  },
  {
    id: "search",
    title: "Search official sources",
    kind: "searching" as const,
    status: "complete" as const,
    meta: "jwt cookie storage",
    elapsed: "2.1s",
  },
  {
    id: "read",
    title: "Read local auth helper",
    kind: "reading" as const,
    status: "complete" as const,
    detail: "Inspected app/api/session/route.ts cookie flags.",
    elapsed: "0.7s",
  },
  {
    id: "tool",
    title: "Run lint check",
    kind: "tool" as const,
    status: "running" as const,
    meta: "bun run lint",
    args: "eslint components/agent/*.tsx",
    elapsed: "4.0s",
    onStop: () => undefined,
  },
  {
    id: "synthesis",
    title: "Synthesize recommendation",
    kind: "planning" as const,
    status: "queued" as const,
  },
  {
    id: "verify",
    title: "Verify against constraints",
    kind: "verification" as const,
    status: "queued" as const,
  },
];

const BLOCKED_REASONS = [
  { label: "missing auth", reason: "auth" as const, title: "GitHub token expired" },
  { label: "timeout", reason: "timeout" as const, title: "Source query timed out" },
  {
    label: "rate limit",
    reason: "rate-limit" as const,
    title: "Search provider throttled",
  },
  {
    label: "policy block",
    reason: "policy" as const,
    title: "External fetch not permitted",
  },
  {
    label: "user input required",
    reason: "input-required" as const,
    title: "Confirm before writing files",
  },
];

export default function ThinkingProcessPage() {
  return (
    <PlaygroundShell
      title="Thinking process"
      description="Product-safe reasoning summaries, source progress, tool activity, and execution receipts. It avoids raw hidden chain-of-thought and keeps active controls reachable."
      breadcrumb={[
        { label: "Thinking process" },
      ]}
    >
      <Section
        title="Active source search"
        hint="Source disclosure is live; Stop is a static-preview callback"
      >
        <ThinkingProcess
          label="Searching sources"
          durationLabel="2.1s"
          status="running"
          defaultOpen
          onStop={() => undefined}
          summary={
            <p>
              I am checking official documentation and nearby code before
              suggesting a token-storage change.
            </p>
          }
          steps={SEARCH_STEPS}
        />
      </Section>

      <Section
        title="Source list states"
        hint="Loading, mixed, and done; the running example's Stop is a static-preview callback"
      >
        <StateGrid
          cols={2}
          items={[
            {
              label: "mixed (done / running / pending)",
              node: (
                <ThinkingProcess
                  label="Working"
                  status="running"
                  durationLabel="1.4s"
                  defaultOpen
                  onStop={() => undefined}
                  steps={SOURCE_LIST_MIXED}
                />
              ),
            },
            {
              label: "source list done",
              node: (
                <ThinkingProcess
                  status="complete"
                  durationLabel="2.3s"
                  defaultOpen
                  steps={SOURCE_LIST_DONE}
                />
              ),
            },
          ]}
        />
      </Section>

      <Section
        title="Tool activity"
        hint="Tool details are live disclosures; Stop controls are static-preview callbacks"
      >
        <ThinkingProcess
          label="Working"
          status="running"
          durationLabel="3.6s"
          defaultOpen
          onStop={() => undefined}
          steps={TOOL_ACTIVITY_STEPS}
        />
      </Section>

      <Section
        title="Expanded text with inline pills"
        hint="Soft summary referencing files and tools inline"
      >
        <ThinkingProcess
          status="complete"
          durationLabel="2s"
          defaultOpen
          summary={
            <p>
              I read <ThinkingInlinePill>app/api/session/route.ts</ThinkingInlinePill>
              and ran <ThinkingInlinePill kind="tool">read_file</ThinkingInlinePill> to
              confirm the cookie flags before drafting the recommendation.
            </p>
          }
        />
      </Section>

      <Section
        title="Blocked steps"
        hint="Missing auth, timeout, rate limit, policy block, user input"
      >
        <StateGrid
          cols={2}
          items={BLOCKED_REASONS.map((item) => ({
            label: item.label,
            node: (
              <ThinkingProcess
                label="Needs attention"
                status="blocked"
                defaultOpen
                variant="compact"
                steps={[
                  {
                    id: item.reason,
                    title: item.title,
                    kind: "blocked",
                    status: "blocked",
                    blockedReason: item.reason,
                  },
                ]}
              />
            ),
          }))}
        />
      </Section>

      <Section
        title="Multi-step timeline"
        hint="Planning through verification; Stop is a static-preview callback"
      >
        <ThinkingProcess
          label="Working"
          status="running"
          durationLabel="7.2s"
          defaultOpen
          onStop={() => undefined}
          steps={TIMELINE_STEPS}
        />
      </Section>

      <Section
        title="Compact transcript"
        hint="Minimal chrome for dense chat threads; Stop is a static-preview callback"
      >
        <ThinkingProcess
          label="Searching sources"
          status="running"
          durationLabel="1.2s"
          defaultOpen
          variant="compact"
          onStop={() => undefined}
          steps={SOURCE_LIST_MIXED}
        />
      </Section>

      <Section title="Lifecycle states" hint="Collapsed, complete, blocked, error">
        <StateGrid
          cols={2}
          items={[
            {
              label: "collapsed idle",
              node: (
                <ThinkingProcess
                  status="idle"
                  defaultOpen={false}
                  variant="compact"
                  steps={[]}
                />
              ),
            },
            {
              label: "complete",
              node: (
                <ThinkingProcess
                  status="complete"
                  durationLabel="2s"
                  defaultOpen={false}
                  variant="compact"
                  steps={COMPLETE_STEPS}
                />
              ),
            },
            {
              label: "blocked",
              node: (
                <ThinkingProcess
                  label="Needs auth"
                  status="blocked"
                  defaultOpen={false}
                  variant="compact"
                  steps={[
                    {
                      id: "auth",
                      title: "GitHub token expired",
                      kind: "blocked",
                      status: "blocked",
                    },
                  ]}
                />
              ),
            },
            {
              label: "error",
              node: (
                <ThinkingProcess
                  label="Search failed"
                  status="error"
                  defaultOpen={false}
                  variant="compact"
                  steps={[
                    {
                      id: "timeout",
                      title: "Source query timed out",
                      kind: "searching",
                      status: "error",
                    },
                  ]}
                />
              ),
            },
          ]}
        />
      </Section>

      <Section title="Markdown reasoning summary">
        <ThinkingProcess
          status="complete"
          durationLabel="4s"
          defaultOpen
          summary={
            <MarkdownBlock density="compact" className="max-w-none text-[12px]">
              <p>
                The answer should separate the safe recommendation from the
                implementation detail.
              </p>
              <ul>
                <li>
                  Store the session token in an <strong>HttpOnly cookie</strong>.
                </li>
                <li>
                  Set <code>Secure</code>, <code>SameSite=Lax</code>, and a
                  server-side expiry.
                </li>
                <li>Only mention localStorage to explain why it is avoided.</li>
              </ul>
            </MarkdownBlock>
          }
          steps={COMPLETE_STEPS}
        />
      </Section>

      <Section title="Inspector variant" hint="Right-panel detail state; Stop is a static-preview callback">
        <ThinkingProcess
          label="Runtime activity"
          status="running"
          durationLabel="5.3s"
          defaultOpen
          variant="inspector"
          onStop={() => undefined}
          summary="Detailed runtime view for files, tool calls, memory retrieval, and blocked preview steps."
          steps={INSPECTOR_STEPS}
          className="max-w-[720px]"
        />
      </Section>
    </PlaygroundShell>
  );
}
