import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";
import { CodeBlock } from "@/components/agent/code-block";
import {
  ChatContainer,
  ChatImageAttachment,
  SourcePillGroup,
} from "@/components/agent/conversation-rich";
import { MarkdownBlock } from "@/components/agent/markdown-block";
import { MessageBubble } from "@/components/agent/message-bubble";
import { MessageActionToolbar } from "@/components/agent/message-action-toolbar";
import { TraceBlock } from "@/components/agent/trace-block";

export default function MessageBubblePage() {
  return (
    <PlaygroundShell
      title="Message bubble"
      description="The container every message in the conversation lives inside. User on the right, assistant/tool on the left, system messages centred. Carries author, timestamp, status, and footer slot."
      breadcrumb={[
        { label: "Message bubble" },
      ]}
    >
      <Section
        title="Conversation — typical flow"
        hint="Static preview: the pinned message actions are callback-less"
      >
        <ChatContainer
          title="Audit-log review"
          subtitle="5 messages · branch audit-log"
          className="max-w-[760px]"
        >
          <MessageBubble role="system" timestamp="09:21">
            Run started · research-writer · main
          </MessageBubble>
          <MessageBubble role="user" timestamp="09:21" status="sent">
            Can you summarise the last 5 commits on the audit-log branch and
            flag anything that looks like a regression?
          </MessageBubble>
          <MessageBubble role="assistant" timestamp="09:21" status="sent">
            <p>
              I&apos;ll pull the log, scan the diffs for risky patterns
              (deletes, env changes, migrations), and write a short rundown.
            </p>
          </MessageBubble>
          <MessageBubble role="tool" author="git" timestamp="09:21">
            <span>git log --oneline -n 5 origin/audit-log</span>
          </MessageBubble>
          <MessageBubble
            role="assistant"
            timestamp="09:22"
            status="streaming"
            footer={<MessageActionToolbar variant="pinned" />}
          >
            <p>
              Three of the five commits are doc-only. The fourth adds a new
              event type to the audit log enum — that touches the persistence
              layer and should be reviewed against the existing index.
            </p>
          </MessageBubble>
        </ChatContainer>
      </Section>

      <Section
        title="Boxed assistant reply"
        hint="Opt back into the box with variant='bubble'; static preview: footer actions are callback-less"
      >
        <div className="max-w-[760px]">
          <MessageBubble role="user" timestamp="09:21" status="sent">
            Walk me through how the audit-log writer batches its flushes.
          </MessageBubble>
          <MessageBubble
            role="assistant"
            variant="bubble"
            timestamp="09:21"
            footer={<MessageActionToolbar variant="pinned" />}
          >
            <p>
              The writer keeps an in-memory ring buffer and flushes on two
              triggers: a 200ms timer and a 64-entry high-water mark, whichever
              comes first. Flushing drains the buffer into a single batched
              insert, so a burst of events costs one round-trip rather than one
              per event.
            </p>
          </MessageBubble>
        </div>
      </Section>

      <Section title="States">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-border-soft bg-surface p-4">
            <div className="mb-2 text-[11px] uppercase tracking-[0.06em] text-tertiary">
              user — sending
            </div>
            <MessageBubble role="user" status="sending">
              Pulling repo now…
            </MessageBubble>
          </div>
          <div className="rounded-lg border border-border-soft bg-surface p-4">
            <div className="mb-2 text-[11px] uppercase tracking-[0.06em] text-tertiary">
              assistant — error
            </div>
            <MessageBubble
              role="assistant"
              variant="bubble"
              timestamp="09:24"
              status="error"
              meta="Retry available · model: claude-opus-4-7"
            >
              The shell command exceeded the 60s timeout. I can retry with a
              narrower scope.
            </MessageBubble>
          </div>
          <div className="rounded-lg border border-border-soft bg-surface p-4">
            <div className="mb-2 text-[11px] uppercase tracking-[0.06em] text-tertiary">
              tool — output
            </div>
            <MessageBubble role="tool" author="postgres" timestamp="09:25">
              SELECT count(*) FROM audit_log WHERE event = &apos;delete&apos;;
            </MessageBubble>
          </div>
          <div className="rounded-lg border border-border-soft bg-surface p-4">
            <div className="mb-2 text-[11px] uppercase tracking-[0.06em] text-tertiary">
              system — centred
            </div>
            <MessageBubble role="system" timestamp="09:30">
              Branch switched to audit-log-fix
            </MessageBubble>
          </div>
        </div>
      </Section>

      <Section title="Compact density">
        <ChatContainer
          title="Quick operator thread"
          subtitle="Compact chat container"
          density="compact"
          className="max-w-[640px]"
        >
          <MessageBubble role="user" density="compact">
            ack.
          </MessageBubble>
          <MessageBubble role="assistant" density="compact">
            Noted, sir.
          </MessageBubble>
          <MessageBubble role="user" density="compact">
            One more thing — open the run details panel.
          </MessageBubble>
          <MessageBubble role="assistant" density="compact">
            On it.
          </MessageBubble>
        </ChatContainer>
      </Section>

      <Section
        title="Rich assistant message states"
        hint="Static preview: message actions are callback-less; source pills open real links"
      >
        <ChatContainer title="Chain-of-thought variants" className="max-w-[760px]">
          <MessageBubble
            role="assistant"
            author="claude-opus-4-7"
            timestamp="10:04"
            footer={<MessageActionToolbar variant="pinned" />}
          >
            <MarkdownBlock density="compact">
              <p>
                The safest implementation keeps the session token out of
                JavaScript and writes it from the Route Handler.
              </p>
            </MarkdownBlock>
            <div className="mt-2">
              <CodeBlock
                variant="chat"
                filename="app/api/session/route.ts"
                language="ts"
                code={`response.cookies.set("session", token, {\n  httpOnly: true,\n  sameSite: "lax",\n  secure: true,\n});`}
              />
            </div>
          </MessageBubble>

          <MessageBubble role="assistant" timestamp="10:05">
            <ChatImageAttachment
              src="/session-token-flow.svg"
              alt="Session token flow diagram"
              fileName="session-token-flow.png"
              sizeLabel="1.2 MB"
              caption="Suggested token handoff sketch"
            />
          </MessageBubble>

          <MessageBubble role="assistant" timestamp="10:06">
            <TraceBlock
              thoughtForMs={3900}
              label="Reasoning stream"
              defaultOpen
            >
              <MarkdownBlock density="compact" className="max-w-none text-[12px]">
                <p>
                  I need to distinguish storage from transport before writing
                  code, otherwise the answer reads like a preference instead of
                  a security boundary.
                </p>
                <ul>
                  <li>
                    Token storage: <strong>HttpOnly cookie</strong>.
                  </li>
                  <li>
                    Cookie flags: <code>Secure</code>, <code>SameSite=Lax</code>.
                  </li>
                  <li>Route Handler writes the cookie after signing.</li>
                </ul>
              </MarkdownBlock>
            </TraceBlock>
          </MessageBubble>

          <MessageBubble role="assistant" timestamp="10:07">
            <SourcePillGroup
              sources={[
                { domain: "nextjs.org", label: "nextjs.org", href: "https://nextjs.org" },
                { domain: "github.com", label: "github.com", href: "https://github.com" },
                { domain: "owasp.org", label: "owasp.org", href: "https://owasp.org", active: true },
                { domain: "developer.mozilla.org", label: "developer.mozilla.org", href: "https://developer.mozilla.org" },
              ]}
            />
          </MessageBubble>
        </ChatContainer>
      </Section>
    </PlaygroundShell>
  );
}
