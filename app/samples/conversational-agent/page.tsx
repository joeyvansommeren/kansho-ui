"use client";

import * as React from "react";
import { Section } from "@/components/playground/playground-shell";
import { DemoShell } from "@/components/playground/demo-shell";
import { MessageBubble } from "@/components/agent/message-bubble";
import { MarkdownBlock } from "@/components/agent/markdown-block";
import { ToolCallCard } from "@/components/agent/tool-call-card";
import { CitationCard } from "@/components/agent/citation-card";
import { ComposeBox } from "@/components/agent/compose-box";
import { RunDetailsPanel, type RunStep } from "@/components/agent/run-details-panel";
import { CodeBlock } from "@/components/agent/code-block";
import {
  ChatImageAttachment,
  SourcePillGroup,
} from "@/components/agent/conversation-rich";
import { TraceBlock } from "@/components/agent/trace-block";

const RUN_STEPS: RunStep[] = [
  { title: "Parse intent", status: "success", durationMs: 320 },
  { title: "Search knowledge base", status: "success", durationMs: 1840 },
  { title: "Retrieve 3 sources", status: "success", durationMs: 480 },
  { title: "Generate response", status: "success", durationMs: 4210 },
  { title: "Validate citations", status: "success", durationMs: 110 },
];

export default function ConversationalAgentPage() {
  const [compose, setCompose] = React.useState("");

  return (
    <DemoShell
      active="conversations"
      breadcrumb={[{ label: "Conversations" }, { label: "Session #2840" }]}
      title="Conversational Agent — Session #2840"
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* thread — minmax(0,…) lets wide code blocks shrink instead of pushing the grid */}
        <div className="flex min-w-0 flex-col gap-4">
          <MessageBubble role="user" timestamp="14:01">
            <p className="text-[13px] text-primary">{"What's the best way to store session tokens in a Next.js app? Should I use cookies or localStorage?"}</p>
          </MessageBubble>

          <MessageBubble role="assistant" author="claude-opus-4-7" timestamp="14:01" status="sent">
            <MarkdownBlock>
              <p>Use <strong>HttpOnly cookies</strong> — not localStorage. {"Here's"} why:</p>
              <ul>
                <li>localStorage is accessible from JavaScript, which makes tokens vulnerable to XSS attacks.</li>
                <li>HttpOnly cookies cannot be read by JavaScript at all — only the browser sends them automatically.</li>
                <li>Pair them with <code>Secure</code> and <code>SameSite=Lax</code> flags for CSRF protection.</li>
              </ul>
              <p>For a Next.js app, the recommended pattern is to set the cookie in a Route Handler or Server Action, using a signing library like <code>jose</code> for JWT tokens.</p>
            </MarkdownBlock>
          </MessageBubble>

          <MessageBubble role="user" timestamp="14:02">
            <p className="text-[13px] text-primary">{"Can you show me how to do the signing with jose? We're already using it in the project."}</p>
          </MessageBubble>

          <MessageBubble role="tool" author="search_knowledge_base" timestamp="14:02" status="sent">
            <ToolCallCard
              toolName="search_knowledge_base"
              status="success"
              input={{ query: "jose JWT signing session tokens Next.js", limit: 5 }}
              output={{ results: 3, top_match: "src/auth/session.ts — createSession with jose SignJWT" }}
              durationMs={1840}
            />
          </MessageBubble>

          <MessageBubble role="assistant" author="claude-opus-4-7" timestamp="14:02" status="sent">
            <MarkdownBlock>
              <p>Your project already has this wired up in <code>src/auth/session.ts</code>. {"Here's"} the relevant signing logic:</p>
            </MarkdownBlock>
            <div className="mt-2">
              <CitationCard
                kind="code"
                title="session.ts — createSession"
                source="src/auth/session.ts"
                snippet="const token = await new SignJWT({ sub: userId, sid: sessionId }).setProtectedHeader({ alg: 'HS256' }).sign(getSecret());"
              />
            </div>
            <MarkdownBlock>
              <p>The key things to note:</p>
              <ul>
                <li><code>getSecret()</code> reads <code>SESSION_SECRET</code> from env — never hardcode the signing key.</li>
                <li><code>SESSION_TTL</code> is 7 days — adjust to your session policy.</li>
                <li>Verification is in <code>verifySession()</code> which calls <code>jwtVerify</code>.</li>
              </ul>
            </MarkdownBlock>
          </MessageBubble>

          <MessageBubble role="user" timestamp="14:03">
            <p className="text-[13px] text-primary">{"Perfect. One more thing — how should the cookie be set in the response? We're using Route Handlers."}</p>
          </MessageBubble>

          <MessageBubble role="assistant" author="claude-opus-4-7" timestamp="14:03" status="streaming">
            <MarkdownBlock>
              <p>In a Route Handler, use <code>NextResponse</code> with <code>.cookies.set()</code>:</p>
            </MarkdownBlock>
            <div className="mt-2">
              <TraceBlock
                thoughtForMs={2400}
                label="Reasoning stream"
                status="thinking"
              >
                <MarkdownBlock density="compact" className="max-w-none text-[12px]">
                  <p>
                    I am keeping the token write server-side and showing only
                    the cookie flags that affect browser exposure.
                  </p>
                </MarkdownBlock>
              </TraceBlock>
            </div>
            <div className="mt-2">
              <CodeBlock
                variant="chat"
                filename="app/api/session/route.ts"
                language="ts"
                code={`const response = NextResponse.json({ ok: true });\nresponse.cookies.set("session", token, {\n  httpOnly: true,\n  secure: true,\n  sameSite: "lax",\n});`}
              />
            </div>
            <div className="mt-2">
              <SourcePillGroup
                sources={[
                  { domain: "nextjs.org", label: "Next.js cookies" },
                  { domain: "owasp.org", label: "OWASP session guidance" },
                  { domain: "github.com", label: "Project session helper" },
                ]}
              />
            </div>
          </MessageBubble>

          <MessageBubble role="assistant" author="claude-opus-4-7" timestamp="14:04" status="sent">
            <ChatImageAttachment
              src="/session-token-flow.svg"
              alt="Session token flow diagram"
              fileName="session-token-flow.svg"
              sizeLabel="18 KB"
              caption="Cookie write flow for the implementation note"
            />
          </MessageBubble>

          {/* compose */}
          <ComposeBox
            value={compose}
            onChange={setCompose}
            onSubmit={() => setCompose("")}
            state="idle"
            model="claude-opus-4-7"
            hint="/commands available"
            placeholder="Ask a follow-up question…"
          />
        </div>

        {/* right: run details */}
        <Section title="Run details">
          <RunDetailsPanel
            runId="run_01hwf3x9an5mrk2c"
            agent="claude-opus-4-7"
            status="success"
            model="claude-opus-4-7"
            startedAt="2026-05-21 at 14:01 UTC"
            durationMs={7120}
            tokensIn={3240}
            tokensOut={1480}
            costUsd={0.04}
            stepCounts={{ total: 5, complete: 5 }}
            steps={RUN_STEPS}
          />
        </Section>
      </div>
    </DemoShell>
  );
}
