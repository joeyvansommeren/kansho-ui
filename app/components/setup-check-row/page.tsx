"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { SetupCheckRow, type SetupCheckStatus } from "@/components/shell/setup-check-row";
import { Button } from "@/components/ui/button";

export default function Page() {
  const [status, setStatus] = React.useState<SetupCheckStatus>("pending");

  const recheck = () => {
    setStatus("checking");
    window.setTimeout(() => setStatus(Math.random() > 0.4 ? "ok" : "fail"), 900);
  };

  return (
    <PlaygroundShell
      title="Setup check row"
      description="One item in a setup / readiness checklist: a leading status glyph (pending / checking / ok / fail / skipped), title + description, and a trailing action slot. The host owns the checking; the row announces state changes via an sr-only status word."
      breadcrumb={[{ label: "Setup check row" }]}
    >
      <Section title="Interactive" hint="Re-check flips pending → checking → ok/fail">
        <div className="max-w-[560px]">
          <SetupCheckRow
            status={status}
            title="Agent CLI"
            description={
              status === "fail"
                ? "Not found on PATH — install it, then re-check."
                : "Uses your own login; run `claude` once in a terminal if you haven't."
            }
            action={
              <Button size="sm" variant="secondary" onClick={recheck} disabled={status === "checking"}>
                Re-check
              </Button>
            }
          />
        </div>
      </Section>

      <Section title="States" hint="pending · checking · ok · fail · skipped">
        <div className="flex max-w-[560px] flex-col gap-2">
          <SetupCheckRow status="pending" title="Agent CLI" description="Waiting for the first check." />
          <SetupCheckRow status="checking" title="Agent CLI" description="Running agentctl --version…" />
          <SetupCheckRow status="ok" title="Agent CLI" description="agentctl 1.4.2 detected." />
          <SetupCheckRow
            status="fail"
            title="Agent CLI"
            description="Not found on PATH."
            action={<Button size="sm" variant="secondary">Install…</Button>}
          />
          <SetupCheckRow status="skipped" title="OpenAI key" description="Skipped — add it later in Settings → Connection." />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
