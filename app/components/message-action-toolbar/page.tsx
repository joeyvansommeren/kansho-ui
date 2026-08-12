"use client";

import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";
import { MessageBubble } from "@/components/agent/message-bubble";
import {
  MessageActionToolbar,
  makeActions,
} from "@/components/agent/message-action-toolbar";

export default function MessageActionToolbarPage() {
  return (
    <PlaygroundShell
      title="Message action toolbar"
      description="The per-message control strip. Reveals on hover or focus-within of the surrounding message; can be pinned permanently for the latest exchange."
      breadcrumb={[
        { label: "Message action toolbar" },
      ]}
    >
      <Section
        title="Hover variant — reveals on hover or focus"
        hint="Static preview: actions are callback-less; Copy only previews visual feedback"
      >
        <div className="flex max-w-[680px] flex-col gap-3 rounded-lg border border-border-soft bg-canvas p-6">
          <MessageBubble
            role="assistant"
            timestamp="09:21"
            footer={<MessageActionToolbar />}
          >
            Three of the five commits are doc-only.
          </MessageBubble>
          <MessageBubble
            role="assistant"
            timestamp="09:22"
            footer={
              <MessageActionToolbar
                actions={makeActions([
                  "copy",
                  "retry",
                  "branch",
                  "thumbs-up",
                  "thumbs-down",
                  "more",
                ])}
              />
            }
          >
            Want me to draft the migration?
          </MessageBubble>
        </div>
      </Section>

      <Section
        title="Pinned variant — always visible"
        hint="Static preview: the displayed actions do not mutate message state"
      >
        <div className="max-w-[680px] rounded-lg border border-border-soft bg-canvas p-6">
          <MessageBubble
            role="assistant"
            timestamp="09:24"
            footer={<MessageActionToolbar variant="pinned" />}
          >
            Done. The migration is in <code>db/migrations/0042_audit_log_delete.sql</code>.
          </MessageBubble>
        </div>
      </Section>

      <Section
        title="Floating variant — anchored above a selection"
        hint="Static preview: selection actions are not wired in this specimen"
      >
        {/* pt-14 reserves a strip for the toolbar so it floats clear of the selection */}
        <div className="relative max-w-[680px] rounded-lg border border-border-soft bg-surface px-6 pb-6 pt-14 text-[13px] leading-[19px] text-primary">
          <p>
            The audit-log enum requires a migration whenever a new event type
            is added.{" "}
            <span className="rounded bg-accent/15 px-0.5 py-px text-accent">
              The current diff adds delete without a backfill
            </span>
            , which contradicts the documented procedure.
          </p>
          <div className="absolute right-6 top-3">
            <MessageActionToolbar
              variant="floating"
              actions={makeActions(["copy", "share", "react", "more"])}
            />
          </div>
        </div>
      </Section>

      <Section
        title="With an active toggle"
        hint="Static preview: active is preset by the caller and does not toggle here"
      >
        <div className="flex max-w-[680px] flex-col gap-3 rounded-lg border border-border-soft bg-canvas p-6">
          <MessageBubble
            role="assistant"
            timestamp="09:31"
            footer={
              <MessageActionToolbar
                variant="pinned"
                actions={[
                  ...makeActions(["copy", "retry"]),
                  {
                    id: "thumbs-up",
                    label: "Good response",
                    active: true,
                    icon: makeActions(["thumbs-up"])[0].icon,
                  },
                  ...makeActions(["thumbs-down", "more"]),
                ]}
              />
            }
          >
            Migration drafted, tests added, lint green.
          </MessageBubble>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
