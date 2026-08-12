"use client";

import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { ProviderOutageNotice } from "@/components/agent/provider-outage-notice";

export default function ProviderOutagePage() {
  return (
    <PlaygroundShell
      title="Provider outage notice"
      description="A warning-tone, provider-level notice shown inline in chat when the AI provider is overloaded or down. Recoverable and transient — amber, not destructive-red. The recovery action can switch to a fallback model, and an optional countdown gates retry until the provider's retry-after has elapsed."
      breadcrumb={[{ label: "Provider outage" }]}
    >
      <Section title="Busy — fallback model" hint="Static preview: the recovery action does not change demo state">
        <ProviderOutageNotice
          variant="busy"
          fallbackModel="Sonnet"
          details="HTTP 529 · overloaded_error · The upstream model is at capacity."
          onRetry={() => undefined}
        />
      </Section>

      <Section title="Busy — with retry countdown" hint="The countdown is live; Retry is a static-preview callback after it reaches 0:00">
        <ProviderOutageNotice
          variant="busy"
          fallbackModel="Sonnet"
          retryAfter={30}
          onRetry={() => undefined}
        />
      </Section>

      <Section title="Rate limited — countdown + details" hint="The countdown and disclosure are live; Retry is a static-preview callback">
        <ProviderOutageNotice
          variant="rate-limited"
          fallbackModel="Sonnet"
          retryAfter={45}
          details="HTTP 429 · rate_limit_exceeded · retry-after: 45s"
          onRetry={() => undefined}
        />
      </Section>

      <Section title="Timeout — fallback, no countdown" hint="Static preview: the recovery action does not change demo state">
        <ProviderOutageNotice
          variant="timeout"
          fallbackModel="Sonnet"
          details={`error: request timed out after 60000ms\n  at Anthropic.messages.create (sdk/resources/messages.ts:212:13)`}
          onRetry={() => undefined}
        />
      </Section>

      <Section title="Hard outage — no fallback" hint="Static preview: the plain Retry does not change demo state">
        <ProviderOutageNotice
          variant="outage"
          details="All upstream regions unreachable. Check the provider status page for live updates."
          onRetry={() => undefined}
        />
      </Section>

      <Section title="Minimal — no details, no countdown" hint="Static preview: the recovery action does not change demo state">
        <ProviderOutageNotice variant="busy" fallbackModel="Sonnet" onRetry={() => undefined} />
      </Section>
    </PlaygroundShell>
  );
}
