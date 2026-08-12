"use client";

import * as React from "react";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";
import { ComposeBox } from "@/components/agent/compose-box";

export default function ComposeBoxPage() {
  const [value, setValue] = React.useState(
    "Open the audit log and find any deletes from the last 24 hours.",
  );
  const [mode, setMode] = React.useState<"Build" | "Plan">("Build");
  const [queueDraft, setQueueDraft] = React.useState(
    "Also check the staging deploy once this run finishes.",
  );
  const [streaming, setStreaming] = React.useState(true);
  const [demoEvent, setDemoEvent] = React.useState("No action yet");

  return (
    <PlaygroundShell
      title="Compose box"
      description="Where the operator addresses the agent. Multi-line input with attachments, skills, model, keyboard hint, and stateful submit/stop. Enter sends; Shift+Enter inserts a newline."
      breadcrumb={[
        { label: "Compose box" },
      ]}
    >
      <p className="text-[12px] text-secondary" role="status">
        Demo event: {demoEvent}
      </p>
      <Section title="Idle — empty">
        <ComposeBox model="opus-4.7" skill="research" />
      </Section>

      <Section
        title="With mode picker"
        hint="Plan / Build — rendered left of the model slot"
      >
        <ComposeBox
          mode={mode}
          model="opus-4.7"
          skill="research"
          onPickMode={() => setMode((m) => (m === "Build" ? "Plan" : "Build"))}
        />
      </Section>

      <Section
        title="Mod-Enter to send"
        hint="submitKey='mod-enter' — Enter inserts a newline, ⌘/Ctrl+Enter sends"
      >
        <ComposeBox
          model="opus-4.7"
          skill="research"
          submitKey="mod-enter"
          placeholder="Draft a multi-line message, then ⌘/Ctrl+Enter to send…"
          onSubmit={() => setDemoEvent("Mod-Enter message submitted")}
        />
      </Section>

      <Section title="Typing — with content">
        <ComposeBox
          model="opus-4.7"
          skill="research"
          value={value}
          onChange={setValue}
          onSubmit={() => {
            setValue("");
            setDemoEvent("Message submitted");
          }}
          state={value.length > 0 ? "typing" : "idle"}
        />
      </Section>

      <Section title="Streaming — Stop replaces Send">
        <ComposeBox
          model="opus-4.7"
          skill="research"
          state={streaming ? "streaming" : "idle"}
          value="Generating run summary…"
          onStop={() => {
            setStreaming(false);
            setDemoEvent("Streaming stopped");
          }}
        />
      </Section>

      <Section
        title="Compose while streaming — queue"
        hint="With onQueue wired, submit parks the next message instead of being disabled; the chip holds it until dismissed"
      >
        <ComposeBox
          model="opus-4.7"
          skill="research"
          state="streaming"
          value={queueDraft}
          onChange={setQueueDraft}
          onQueue={() => setQueueDraft("")}
        />
      </Section>

      <Section title="Submitting">
        <ComposeBox
          model="opus-4.7"
          skill="research"
          state="submitting"
          value="Sending the request…"
        />
      </Section>

      <Section title="Disabled — agent unavailable">
        <ComposeBox
          model="opus-4.7"
          state="disabled"
          placeholder="Agent is offline — reconnect to send"
          hint="reconnect required"
        />
      </Section>

      <Section title="With attachments">
        <ComposeBox
          model="opus-4.7"
          skill="research"
          value="Take a look at these and tell me which ones touch the audit log."
          state="typing"
          onSubmit={() => setDemoEvent("Attachment message submitted")}
          attachments={[
            { id: "a", label: "audit-log-schema.md" },
            { id: "b", label: "lib/risk.ts" },
            { id: "c", label: "postgres.org/REINDEX", kind: "url" },
          ]}
        />
      </Section>

      <Section title="Pinned to a viewport bottom">
        <div className="relative h-[280px] overflow-hidden rounded-lg border border-border-soft bg-canvas">
          <div className="h-full overflow-y-auto p-6 text-[12px] text-tertiary">
            <p>Imagine a conversation scrolling here…</p>
            <p className="mt-2">…the compose box stays planted at the bottom.</p>
          </div>
          <div className="absolute inset-x-0 bottom-0 border-t border-border-soft bg-canvas/95 p-3 backdrop-blur">
            <ComposeBox model="opus-4.7" skill="research" hint="all systems go" />
          </div>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
