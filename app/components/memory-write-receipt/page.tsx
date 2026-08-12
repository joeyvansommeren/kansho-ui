"use client";

import * as React from "react";
import { MemoryWriteReceipt } from "@/components/memory/memory-write-receipt";
import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";

export default function Page() {
  const [undone, setUndone] = React.useState(false);
  return (
    <PlaygroundShell
      title="Memory write receipt"
      description="A durable receipt for every memory write — what was stored, why, where it landed, and whether it can be undone. Memory should never be silent."
      breadcrumb={[{ label: "Memory write receipt" }]}
    >
      <Section title="Reversible write" hint="Live demo: Undo updates the visible demo state">
        <div className="max-w-[460px]">
          <MemoryWriteReceipt
            fact="Avery prefers concise status updates during long-running tasks."
            reason="Stated as a standing rule in the global playbook."
            layer="user"
            timestamp="just now"
            reversible
            onUndo={() => setUndone(true)}
          />
          <p className="mt-2 text-[11px] text-secondary" role="status">
            Demo state: {undone ? "undo requested" : "stored"}
          </p>
        </div>
      </Section>

      <Section title="Reversible vs irreversible" hint="Static preview: Undo requires host persistence">
        <StateGrid
          cols={2}
          items={[
            {
              label: "reversible",
              node: (
                <MemoryWriteReceipt
                  className="w-full"
                  fact="Session lock acquired on audit.logs."
                  reason="Prevents two agents writing the ledger at once."
                  layer="session"
                  timestamp="14:02"
                  reversible
                  onUndo={() => {}}
                />
              ),
            },
            {
              label: "irreversible",
              node: (
                <MemoryWriteReceipt
                  className="w-full"
                  fact="Compliance evidence retained for 7 years."
                  reason="Required by org retention policy."
                  layer="organization"
                  timestamp="09:14"
                  reversible={false}
                />
              ),
            },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
