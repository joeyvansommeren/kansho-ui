import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";
import { StreamingIndicator } from "@/components/agent/streaming-indicator";

export default function StreamingIndicatorPage() {
  return (
    <PlaygroundShell
      title="Streaming indicator"
      description="The smallest possible signal that the agent is alive and producing output. Used in message bubbles, control bars, and inspector headers."
      breadcrumb={[{ label: "Streaming indicator" }]}
    >
      <Section title="Pill — states">
        <StateGrid
          cols={3}
          items={[
            { label: "thinking", node: <StreamingIndicator state="thinking" /> },
            { label: "streaming", node: <StreamingIndicator state="streaming" tokensPerSec={42} /> },
            { label: "tool", node: <StreamingIndicator state="tool" label="Calling postgres.query" /> },
            { label: "stalled", node: <StreamingIndicator state="stalled" /> },
            { label: "done", node: <StreamingIndicator state="done" /> },
            { label: "small", node: <StreamingIndicator state="streaming" size="sm" tokensPerSec={28} /> },
          ]}
        />
      </Section>

      <Section title="Inline in a message bubble">
        <div className="max-w-[560px] rounded-lg border border-border-soft bg-surface p-4 text-[13px] leading-5 text-primary">
          <div className="mb-2 text-[11px] uppercase tracking-[0.06em] text-tertiary">
            Assistant
          </div>
          <p>
            I&apos;ll start by checking the build logs to see which step
            failed, then I&apos;ll diff the last green commit against the
            current one
            <StreamingIndicator
              variant="cursor"
              className="ml-0.5 align-baseline"
            />
          </p>
          <div className="mt-3">
            <StreamingIndicator variant="inline" state="streaming" tokensPerSec={38} />
          </div>
        </div>
      </Section>

      <Section title="Cursor — drop-in for partial text">
        <div className="flex flex-col gap-3 text-[13px] leading-5 text-primary">
          <p>
            One moment, sir — drafting the comparison table
            <StreamingIndicator variant="cursor" />
          </p>
          <p className="text-secondary">
            <span className="font-mono">$</span> npm install
            <StreamingIndicator variant="cursor" />
          </p>
        </div>
      </Section>

      <Section title="In a header strip">
        <div className="flex items-center justify-between rounded-lg border border-border-soft bg-surface px-4 py-2.5">
          <span className="text-[13px] font-medium text-primary">
            research-writer · run_8f3a2c1d
          </span>
          <StreamingIndicator state="streaming" size="sm" tokensPerSec={51} />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
