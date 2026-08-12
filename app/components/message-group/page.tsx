import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";
import { ChatContainer } from "@/components/agent/conversation-rich";
import { MessageBubble } from "@/components/agent/message-bubble";
import { DayDivider, MessageGroup } from "@/components/agent/message-group";

export default function MessageGroupPage() {
  return (
    <PlaygroundShell
      title="Message group"
      description="Thread coalescing: wraps a run of same-author message bubbles and shows the author/timestamp header once, suppressing it on the follow-up lines. Reclaims the vertical space a repeated header would eat on every burst. DayDivider marks the date breaks."
      breadcrumb={[{ label: "Message group" }]}
    >
      <Section
        title="Grouped vs. ungrouped"
        hint="The header renders once for the whole burst — compare the repeated headers on the right"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border-soft bg-surface p-4">
            <div className="mb-2 text-[11px] uppercase tracking-[0.06em] text-tertiary">
              grouped
            </div>
            <MessageGroup>
              <MessageBubble role="assistant" timestamp="09:22" status="sent">
                Three of the five commits are doc-only.
              </MessageBubble>
              <MessageBubble role="assistant">
                The fourth adds a new event type to the audit-log enum.
              </MessageBubble>
              <MessageBubble role="assistant">
                That touches the persistence layer — worth a look against the
                existing index.
              </MessageBubble>
            </MessageGroup>
          </div>
          <div className="rounded-lg border border-border-soft bg-surface p-4">
            <div className="mb-2 text-[11px] uppercase tracking-[0.06em] text-tertiary">
              ungrouped
            </div>
            <MessageBubble role="assistant" timestamp="09:22" status="sent">
              Three of the five commits are doc-only.
            </MessageBubble>
            <MessageBubble role="assistant" timestamp="09:22" status="sent">
              The fourth adds a new event type to the audit-log enum.
            </MessageBubble>
            <MessageBubble role="assistant" timestamp="09:22" status="sent">
              That touches the persistence layer — worth a look against the
              existing index.
            </MessageBubble>
          </div>
        </div>
      </Section>

      <Section title="In a thread — bursts and a day divider">
        <ChatContainer
          title="Audit-log review"
          subtitle="branch audit-log"
          className="max-w-[760px]"
        >
          <MessageGroup>
            <MessageBubble role="user" timestamp="Yesterday 17:40" status="sent">
              Can you summarise the last 5 commits on the audit-log branch?
            </MessageBubble>
            <MessageBubble role="user" status="sent">
              And flag anything that looks like a regression.
            </MessageBubble>
          </MessageGroup>

          <DayDivider label="Today" />

          <MessageGroup>
            <MessageBubble role="assistant" timestamp="09:22" status="sent">
              I&apos;ll pull the log and scan the diffs for risky patterns.
            </MessageBubble>
            <MessageBubble role="assistant">
              Three of the five commits are doc-only.
            </MessageBubble>
            <MessageBubble role="assistant">
              The fourth adds a new event type to the audit-log enum — worth a
              review against the existing index.
            </MessageBubble>
          </MessageGroup>
        </ChatContainer>
      </Section>

      <Section title="Day divider on its own">
        <div className="max-w-[420px]">
          <DayDivider label="July 8" />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
