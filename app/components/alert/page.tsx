"use client";

import * as React from "react";
import { Alert } from "@/components/ui/alert";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

export default function Page() {
  const [dismissed, setDismissed] = React.useState(false);
  const [sandboxDismissed, setSandboxDismissed] = React.useState(false);

  return (
    <PlaygroundShell
      title="Alert"
      description="Inline banner for status and system messages. Five tones, an optional title, an optional action, and an optional dismiss. A full 1px tone-tinted border over a soft tone tint keeps it quiet inside content."
      breadcrumb={[{ label: "Alert" }]}
    >
      <Section title="Tones" hint="neutral · accent · success · warning · danger">
        <div className="flex max-w-[640px] flex-col gap-3">
          <Alert
            tone="neutral"
            message="Background indexing is paused while the workspace is idle."
          />
          <Alert
            tone="accent"
            message="A new model, claude-opus-4-8, is available for this workspace."
          />
          <Alert
            tone="success"
            message="Secrets rotated. All agents picked up the new keys."
          />
          <Alert
            tone="warning"
            message="This run is approaching its token budget — 82% used."
          />
          {sandboxDismissed ? (
            <button
              type="button"
              onClick={() => setSandboxDismissed(false)}
              className="self-start text-[12px] font-medium text-accent hover:underline"
            >
              Reset dismissed alert
            </button>
          ) : (
            <Alert
              tone="danger"
              message="The sandbox lost connection. The last two steps were not saved. Reconnect to resume the run."
              cta={{ label: "Reconnect", onClick: () => setSandboxDismissed(true) }}
              onDismiss={() => setSandboxDismissed(true)}
            />
          )}
        </div>
      </Section>

      <Section title="With title">
        <div className="max-w-[640px]">
          <Alert
            tone="warning"
            title="Approval required."
            message="An agent wants to write to .env.local. Review the change before it continues."
          />
        </div>
      </Section>

      <Section title="With action">
        <div className="max-w-[640px]">
          <Alert
            tone="accent"
            title="Memory updated."
            message="The orchestrator added a constraint to working memory."
            cta={{ label: "View", onClick: () => {} }}
          />
        </div>
      </Section>

      <Section title="Dismissible">
        <div className="max-w-[640px]">
          {dismissed ? (
            <button
              type="button"
              onClick={() => setDismissed(false)}
              className="text-[12px] font-medium text-accent hover:underline"
            >
              Reset dismissed alert
            </button>
          ) : (
            <Alert
              tone="neutral"
              message="You can dismiss this notice once you've read it."
              onDismiss={() => setDismissed(true)}
            />
          )}
        </div>
      </Section>
    </PlaygroundShell>
  );
}
