"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import {
  AgentPlanActivity,
  PlanHeader,
  PlanRunningStep,
  PlanUpdateNote,
  type PlanActivityStep,
} from "@/components/agent/agent-plan-activity";
import { SoftwareConnectCard } from "@/components/agent/software-connect-card";

function slackLogo() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="https://www.google.com/s2/favicons?domain=slack.com&sz=64"
      alt=""
      className="h-full w-full object-cover"
    />
  );
}

function Caption({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-tertiary">
      {children}
    </p>
  );
}

const REFERENCE_ACTIVITY: PlanActivityStep[] = [
  {
    id: "read",
    label: "Read",
    path: "/docs/model-coverage",
    status: "success",
    durationMs: 1200,
    meta: "1,420 words · 6 sections",
  },
  {
    id: "fetch",
    label: "Fetch competitor citations (last 7d)",
    status: "success",
    durationMs: 3400,
  },
  {
    id: "matrix",
    label: "Update matrix with Gemini 2.5, Llama 4",
    status: "success",
    durationMs: 8100,
    action: { label: "Edit page", onClick: () => undefined },
  },
  {
    id: "draft",
    label: "Draft",
    path: "/briefs/tool-use-benchmarks",
    status: "success",
    durationMs: 74000,
    action: { label: "Edit page", onClick: () => undefined },
  },
  {
    id: "alert",
    label: "Set visibility alert (< 14% · 2 checks)",
    status: "running",
  },
  {
    id: "post",
    label: "Post summary to #brand-team",
    status: "pending",
    action: { label: "Post to Slack", onClick: () => undefined },
  },
];

export default function AgentPlanActivityPage() {
  return (
    <PlaygroundShell
      title="Agent plan + activity"
      description="An agent-plan surface embedded in a chat thread. Each section — the plan-update note, the plan header, the running step + activity log, and inline connection approvals — is its own component; AgentPlanActivity threads them together with a connecting line."
      breadcrumb={[{ label: "Agent plan + activity" }]}
    >
      <Section
        title="Full plan — threaded"
        hint="Disclosures are live; plan, item, and connection actions are preview callbacks"
      >
        <div className="max-w-[560px]">
          <AgentPlanActivity
            update={{
              lead: "Done, I updated the title from Best to Top.",
              change: 'Changed “Best” to “Top”',
              onRevert: () => undefined,
            }}
            planTitle="Blog post update"
            triggered
            onViewPlan={() => undefined}
            currentStep="Set visibility alert"
            stepIndex={4}
            stepTotal={6}
            elapsedMs={139000}
            activity={REFERENCE_ACTIVITY}
            connections={[
              {
                id: "slack",
                app: "Profound",
                tool: "Slack",
                logo: slackLogo(),
                onApprove: () => undefined,
                onDeny: () => undefined,
              },
            ]}
          />
        </div>
      </Section>

      <Section title="Sections, on their own" hint="Each block is reusable; the displayed actions are static-preview callbacks">
        <div className="flex max-w-[560px] flex-col gap-6">
          <div>
            <Caption>PlanUpdateNote</Caption>
            <PlanUpdateNote
              lead="Done, I updated the title from Best to Top."
              change='Changed “Best” to “Top”'
              onRevert={() => undefined}
            />
          </div>
          <div>
            <Caption>PlanHeader</Caption>
            <PlanHeader
              planTitle="Blog post update"
              triggered
              onViewPlan={() => undefined}
            />
          </div>
          <div>
            <Caption>PlanRunningStep</Caption>
            <PlanRunningStep
              currentStep="Set visibility alert"
              stepIndex={4}
              stepTotal={6}
              elapsedMs={139000}
              activity={REFERENCE_ACTIVITY}
            />
          </div>
          <div>
            <Caption>Connection (SoftwareConnectCard)</Caption>
            <SoftwareConnectCard
              app="Profound"
              tool="Slack"
              logo={slackLogo()}
              onApprove={() => undefined}
              onDeny={() => undefined}
            />
          </div>
        </div>
      </Section>

      <Section title="Plan header — states" hint="View plan uses a static-preview callback">
        <div className="flex max-w-[560px] flex-col gap-3">
          <PlanHeader planTitle="Blog post update" triggered onViewPlan={() => undefined} />
          <PlanHeader planTitle="Refactor auth module" onViewPlan={() => undefined} />
          <PlanHeader planTitle="Weekly digest (no actions)" />
        </div>
      </Section>

      <Section title="Running step — activity open vs collapsed">
        <div className="flex max-w-[560px] flex-col gap-4">
          <PlanRunningStep
            currentStep="Run integration tests"
            stepIndex={3}
            stepTotal={5}
            elapsedMs={47000}
            activity={[
              { id: "a", label: "Read", path: "/lib/auth.ts", status: "success", durationMs: 900 },
              { id: "b", label: "Extract token helper", status: "success", durationMs: 12000 },
              { id: "c", label: "Run integration tests", status: "running" },
              { id: "d", label: "Update docs", status: "pending" },
            ]}
          />
          <PlanRunningStep
            currentStep="Compose email"
            stepIndex={2}
            stepTotal={3}
            elapsedMs={8000}
            defaultActivityOpen={false}
            activity={[
              { id: "a", label: "Gather metrics", status: "success", durationMs: 2100 },
              { id: "b", label: "Compose email", status: "running" },
              { id: "c", label: "Send", status: "pending" },
            ]}
          />
        </div>
      </Section>

      <Section title="Threaded — no update note or connection" hint="Composer with just header + running step; plan actions are static-preview callbacks">
        <div className="max-w-[560px]">
          <AgentPlanActivity
            planTitle="Refactor auth module"
            triggered
            onViewPlan={() => undefined}
            currentStep="Run integration tests"
            stepIndex={3}
            stepTotal={5}
            elapsedMs={47000}
            activity={[
              { id: "a", label: "Read", path: "/lib/auth.ts", status: "success", durationMs: 900 },
              { id: "b", label: "Extract token helper", status: "success", durationMs: 12000 },
              { id: "c", label: "Run integration tests", status: "running" },
              { id: "d", label: "Update docs", status: "pending" },
            ]}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
