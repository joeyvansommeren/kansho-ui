"use client";

import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { InlineUrlPill } from "@/components/agent/inline-url-pill";
import { MessageBubble } from "@/components/agent/message-bubble";

export default function InlineUrlPillPage() {
  return (
    <PlaygroundShell
      title="Inline URL pill"
      description="A URL shared in a chat message, rendered inline within the prose as a compact link chip — a favicon marks the service, the host + path is shown (truncated), and the pill sits on the text baseline and wraps as a unit. Clickable; opens in a new tab."
      breadcrumb={[{ label: "Inline URL pill" }]}
    >
      <Section title="In a message — the reference" hint="Reads cleanly in both the user (grey) and assistant (light) bubble">
        <div className="flex flex-col gap-2">
          <MessageBubble role="user">
            This looks great, but can we modify this a bit? Go through this video{" "}
            <InlineUrlPill url="https://www.youtube.com/watch?v=4y33h81phKU" /> and
            incorporate how a research gap is defined as an unresolved or unanswered
            problem within existing literature.
          </MessageBubble>
          <MessageBubble role="assistant">
            Good call. The clearest walkthrough is{" "}
            <InlineUrlPill url="https://www.youtube.com/watch?v=4y33h81phKU" /> — I&apos;ll
            mirror its framing of a research gap as an unresolved problem within the
            existing literature.
          </MessageBubble>
        </div>
      </Section>

      <Section title="Known services — inline in prose">
        <p className="max-w-[520px] text-[13px] leading-[22px] text-secondary">
          The walkthrough is on{" "}
          <InlineUrlPill url="https://www.youtube.com/watch?v=4y33h81phKU" />, the
          source lives at{" "}
          <InlineUrlPill url="https://github.com/vercel/next.js" />, and the design
          file is <InlineUrlPill url="https://www.figma.com/file/abc123/Kit" /> — take
          a look before the sync.
        </p>
      </Section>

      <Section title="Long URL — truncates with an ellipsis" hint="Full URL on hover / for screen readers">
        <p className="max-w-[520px] text-[13px] leading-[22px] text-secondary">
          Logs are at{" "}
          <InlineUrlPill url="https://console.cloud.example.com/logs?project=agent-platform&from=2026-05-01&to=2026-05-30&severity=error" />{" "}
          if you want the full trace.
        </p>
      </Section>

      <Section title="Fallback + label override" hint="Globe shows when a favicon fails to load">
        <div className="flex flex-wrap items-center gap-3">
          <InlineUrlPill url="https://nonexistent-host.invalid/some/path" />
          <InlineUrlPill
            url="https://github.com/joeyvansommeren/kansho-ui"
            label="the components repo"
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
