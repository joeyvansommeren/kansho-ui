"use client";

import * as React from "react";
import {
  ContinuationTokenBanner,
  type ContinuationState,
} from "@/components/tasks/continuation-token-banner";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const DETAIL: Record<ContinuationState, string> = {
  polling: "Next poll in 4s",
  reconnecting: "Attempt 2 of 5",
  interrupted: "Stream dropped 8s ago",
  resumed: "Caught up to live",
};

const STATES: ContinuationState[] = [
  "polling",
  "reconnecting",
  "interrupted",
  "resumed",
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Continuation token banner"
      description="Background and long-running tasks can outlive their stream. This banner surfaces the continuation token and the current connection posture — polling, reconnecting, interrupted, resumed — with a clear reconnect affordance."
      breadcrumb={[{ label: "Continuation token banner" }]}
    >
      <Section title="States" hint="Static preview: Copy and Reconnect require host callbacks">
        <div className="flex max-w-[640px] flex-col gap-3">
          {STATES.map((state) => (
            <ContinuationTokenBanner
              key={state}
              state={state}
              token="cont_8f29ac01b7"
              detail={DETAIL[state]}
              onReconnect={() => undefined}
              onCopyToken={() => undefined}
            />
          ))}
        </div>
      </Section>
    </PlaygroundShell>
  );
}
