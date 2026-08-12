"use client";

import { RunSummaryCard } from "@/components/sandbox/run-summary-card";
import {
  PlaygroundShell,
  Section,

} from "@/components/playground/playground-shell";

export default function RunSummaryCardPage() {
  return (
    <PlaygroundShell
      title="Run summary card"
      description="Post-run outcome card: status, duration, cost, and follow-up actions."
      breadcrumb={[{ label: "Run summary card" }]}
    >
      <Section title="Outcomes" hint="Static preview: failed-run actions require host callbacks">
        <div className="flex max-w-lg flex-col gap-3">
          <RunSummaryCard
            runId="run_01hwf4m8kj2nqp7r"
            outcome="passed"
            duration="1m 42s"
            spend="$0.28"
            totalTests={6}
            passedTests={6}
            failedTests={0}
            receiptId="rcpt_9f3kzq"
            completedAt="2026-05-21 at 14:02 UTC"
          />

          <RunSummaryCard
            runId="run_01hwf3x9an5mrk2c"
            outcome="failed"
            duration="0m 58s"
            spend="$0.14"
            totalTests={6}
            passedTests={5}
            failedTests={1}
            receiptId="rcpt_7a1mwp"
            completedAt="2026-05-21 at 13:44 UTC"
          />

          <RunSummaryCard
            runId="run_01hwf2t6be8mzj1a"
            outcome="warning"
            duration="2m 11s"
            spend="$0.41"
            totalTests={6}
            passedTests={6}
            completedAt="2026-05-21 at 13:21 UTC"
          />

          <RunSummaryCard
            runId="run_01hwf5p0dl3nqs8v"
            outcome="running"
            duration="0m 34s"
            spend="$0.09"
            totalTests={6}
            passedTests={3}
          />
        </div>
      </Section>

      <Section
        title="Error & recovery"
        hint="Static preview: Re-run and View logs require host callbacks; a passed run shows neither"
      >
        <div className="flex max-w-lg flex-col gap-3">
          <RunSummaryCard
            runId="run_01hwf3x9an5mrk2c"
            outcome="failed"
            duration="0m 58s"
            spend="$0.14"
            totalTests={6}
            passedTests={5}
            failedTests={1}
            receiptId="rcpt_7a1mwp"
            onRerun={() => {}}
            onViewLogs={() => {}}
          />
          <RunSummaryCard
            runId="run_01hwf4m8kj2nqp7r"
            outcome="passed"
            duration="1m 42s"
            spend="$0.28"
            totalTests={6}
            passedTests={6}
            onRerun={() => {}}
            onViewLogs={() => {}}
          />
        </div>
      </Section>

      <Section title="With receipt jump handler">
        <RunSummaryCard
          runId="run_01hwf4m8kj2nqp7r"
          outcome="passed"
          duration="1m 42s"
          spend="$0.28"
          totalTests={6}
          passedTests={6}
          receiptId="rcpt_9f3kzq"
          onViewReceipt={(id) => alert(`View receipt: ${id}`)}
          className="max-w-lg"
        />
      </Section>
    </PlaygroundShell>
  );
}
