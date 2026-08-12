"use client";

import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";
import { ChatContainer } from "@/components/agent/conversation-rich";
import { InlineArtifactCard } from "@/components/agent/inline-artifact-card";
import { MessageBubble } from "@/components/agent/message-bubble";

export default function InlineArtifactCardPage() {
  return (
    <PlaygroundShell
      title="Inline artifact card"
      description="The in-thread artifact affordance — a compact quiet card carrying a file-type glyph, name, one-line meta, and Open / Diff / Download actions. Sized to sit inside a prose message column; no thumbnail, so nothing loads over the network."
      breadcrumb={[{ label: "Inline artifact card" }]}
    >
      <Section title="Kinds" hint="Artifact actions are static-preview callbacks">
        <div className="flex flex-col gap-2">
          <InlineArtifactCard
            kind="file"
            name="lib/audit.ts"
            meta="TypeScript · 4.1 KB · updated 2m ago"
            onOpen={() => undefined}
          />
          <InlineArtifactCard
            kind="document"
            name="handoff-notes.md"
            meta="Markdown · 1.2 KB"
            onOpen={() => undefined}
          />
          <InlineArtifactCard
            kind="image"
            name="session-token-flow.png"
            meta="PNG · 1.2 MB"
            onOpen={() => undefined}
            onDownload={() => undefined}
          />
          <InlineArtifactCard
            kind="report"
            name="risk-report.pdf"
            meta="PDF · 82 KB · generated just now"
            onOpen={() => undefined}
            onDownload={() => undefined}
          />
          <InlineArtifactCard
            kind="patch"
            name="audit-log-fix.patch"
            meta="Diff · +48 −12 across 3 files"
            onOpen={() => undefined}
            onDiff={() => undefined}
          />
        </div>
      </Section>

      <Section
        title="Action slots"
        hint="Static preview: Open, Diff, and Download show the optional action slots without changing demo state"
      >
        <div className="flex flex-col gap-2">
          <InlineArtifactCard
            kind="patch"
            name="all-actions.patch"
            meta="Open · Diff · Download"
            onOpen={() => undefined}
            onDiff={() => undefined}
            onDownload={() => undefined}
          />
          <InlineArtifactCard
            kind="file"
            name="open-only.ts"
            meta="Just the primary Open action"
            onOpen={() => undefined}
          />
        </div>
      </Section>

      <Section title="In a thread — inside an assistant message" hint="Artifact actions are static-preview callbacks">
        <ChatContainer title="Code agent" className="max-w-[760px]">
          <MessageBubble role="assistant" timestamp="09:24" status="sent">
            <p>
              I patched the batched writer and regenerated the risk report.
              Both are attached below.
            </p>
            <div className="mt-2 flex flex-col gap-2">
              <InlineArtifactCard
                kind="patch"
                name="audit-log-fix.patch"
                meta="Diff · +48 −12 across 3 files"
                onOpen={() => undefined}
                onDiff={() => undefined}
              />
              <InlineArtifactCard
                kind="report"
                name="risk-report.pdf"
                meta="PDF · 82 KB · generated just now"
                onOpen={() => undefined}
                onDownload={() => undefined}
              />
            </div>
          </MessageBubble>
        </ChatContainer>
      </Section>
    </PlaygroundShell>
  );
}
