import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";
import { ThinkingIndicator } from "@/components/agent/thinking-indicator";
import { MessageBubble } from "@/components/agent/message-bubble";
import { StreamingIndicator } from "@/components/agent/streaming-indicator";

export default function ThinkingIndicatorPage() {
  return (
    <PlaygroundShell
      title="Thinking indicator"
      description="Chat-position typing indicator shown between send and the agent's first streamed token. Three gently pulsing dots that sit where the assistant message will appear."
      breadcrumb={[{ label: "Thinking indicator" }]}
    >
      <Section title="Default">
        <ThinkingIndicator />
      </Section>

      <Section title="Tones">
        <StateGrid
          cols={2}
          items={[
            { label: "blue (default)", node: <ThinkingIndicator tone="blue" /> },
            { label: "neutral", node: <ThinkingIndicator tone="neutral" /> },
          ]}
        />
      </Section>

      <Section title="In a message thread">
        <div className="flex max-w-[640px] flex-col gap-3">
          {/* The user's message — already delivered */}
          <div className="flex w-full flex-row-reverse py-2">
            <div className="flex min-w-0 flex-1 flex-col items-end gap-1">
              <div className="flex flex-row-reverse items-baseline gap-2 text-[11px] text-tertiary">
                <span className="font-medium text-secondary">You</span>
              </div>
              <div className="max-w-[min(680px,100%)] rounded-lg border border-border-soft bg-surface-muted px-3.5 py-2.5 text-[13px] leading-[19px] text-primary">
                Refactor the authentication middleware to use JWT tokens instead of sessions.
              </div>
            </div>
          </div>

          {/* The thinking indicator — agent is working */}
          <ThinkingIndicator />

          {/* For comparison: what comes next — an assistant reply streaming */}
          <MessageBubble role="assistant" author="Claude" variant="prose" status="streaming">
            I&apos;ll start by examining the current session-based middleware to understand the auth flow
            <StreamingIndicator variant="cursor" className="ml-0.5 align-baseline" />
          </MessageBubble>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
