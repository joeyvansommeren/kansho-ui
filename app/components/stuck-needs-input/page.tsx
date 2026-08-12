"use client";

import * as React from "react";
import { StuckNeedsInputCard } from "@/components/control-plane/stuck-needs-input-card";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

export default function Page() {
  const [answers, setAnswers] = React.useState<Record<string, string>>({});

  const status = (id: string) => (
    <p className="mt-2 text-[11px] text-tertiary">
      Demo answer:{" "}
      <span className="font-mono text-secondary">{answers[id] ?? "waiting"}</span>
    </p>
  );

  return (
    <PlaygroundShell
      title="Stuck / needs-input card"
      description="A focused card that surfaces when an agent has hit a question only the operator can answer. Distinct from paused: the agent is alive, waiting, and has a concrete decision to offer."
      breadcrumb={[{ label: "Stuck / needs-input card" }]}
    >
      <Section title="Needs input — with answer choices">
        <StuckNeedsInputCard
          id="SI-118"
          reason="needs-input"
          agent={{ name: "Plan & dispatch", model: "claude-opus-4-7" }}
          mission={{ id: "M-2014", label: "Compact audit log payloads above 4KB" }}
          question="Staging row delta is 0.83% — above the 0.5% drift threshold. Should I cut over to production anyway, abort, or hold for review?"
          context="psql: SELECT COUNT(*) FROM audit.chunks → 144,019 / src expected 145,225"
          waitedFor="3m 48s"
          options={[
            { id: "hold", label: "Hold for review", tone: "neutral" },
            { id: "abort", label: "Abort", tone: "danger" },
            { id: "cut", label: "Cut over", tone: "accent" },
          ]}
          onAnswer={(optionId) =>
            setAnswers((curr) => ({ ...curr, "SI-118": optionId }))
          }
        />
        {status("SI-118")}
      </Section>

      <Section title="Blocked — tool failure">
        <StuckNeedsInputCard
          id="SI-119"
          reason="tool-failure"
          agent={{ name: "Slack notifier", model: "claude-haiku-4-5" }}
          mission={{ id: "M-2011", label: "Coalesce alerts" }}
          question="Slack chat.postMessage returned 503 on three consecutive retries. I'm pausing notifications. Retry, queue locally, or abandon?"
          context="slack.com/api/chat.postMessage → 503 Service Unavailable (x3)"
          waitedFor="38s"
          options={[
            { id: "retry", label: "Retry once more", tone: "neutral" },
            { id: "queue", label: "Queue locally", tone: "accent" },
            { id: "abandon", label: "Abandon", tone: "danger" },
          ]}
          onAnswer={(optionId) =>
            setAnswers((curr) => ({ ...curr, "SI-119": optionId }))
          }
        />
        {status("SI-119")}
      </Section>

      <Section title="Ambiguous request — no options">
        <StuckNeedsInputCard
          id="SI-120"
          reason="ambiguous"
          agent={{ name: "Audit writer", model: "claude-sonnet-4-6" }}
          question="The postmortem template references both 'incident commander' and 'oncall lead' — should I treat these as the same role for INC-218, or as distinct fields?"
        />
      </Section>
    </PlaygroundShell>
  );
}
