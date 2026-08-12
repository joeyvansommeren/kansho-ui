"use client";

import * as React from "react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import {
  SoftwareConnectCard,
  type ConnectScope,
  type ConnectStatus,
} from "@/components/agent/software-connect-card";

function favicon(domain: string) {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
}

function Logo({ domain }: { domain: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={favicon(domain)} alt="" className="h-full w-full object-cover" />
  );
}

function InteractiveDemo() {
  const [status, setStatus] = React.useState<ConnectStatus>("pending");
  const [scope, setScope] = React.useState<ConnectScope | null>(null);

  return (
    <div className="space-y-2">
      <SoftwareConnectCard
        app="Profound"
        tool="Framer"
        logo={<Logo domain="framer.com" />}
        status={status}
        onApprove={(s) => {
          setScope(s);
          setStatus("connected");
        }}
        onDeny={() => setStatus("denied")}
      />
      <div className="flex items-center gap-3 text-[12px] text-tertiary">
        <span>
          status: {status}
          {scope ? ` (${scope})` : ""}
        </span>
        {status !== "pending" && (
          <button
            type="button"
            className="text-accent transition-colors hover:text-accent-strong"
            onClick={() => {
              setStatus("pending");
              setScope(null);
            }}
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

export default function SoftwareConnectPage() {
  return (
    <PlaygroundShell
      title="Software connect card"
      description="A logo-led approval card for connecting an agent to an external software tool (Framer, Slack, Figma…). A split-button offers the approval scope (allow once / this session / always), with a Deny secondary and resolved connected / denied states."
      breadcrumb={[{ label: "Software connect" }]}
    >
      <Section
        title="Pending — the reference"
        hint="Static preview: scope selection is live locally, but approve and deny do not change page state"
      >
        <div className="max-w-[420px]">
          <p className="text-[12px] text-tertiary">Tool calling</p>
          <p className="mb-3 mt-1 text-[13px] text-secondary">
            I need approval before publishing this to Framer.
          </p>
          <SoftwareConnectCard
            app="Profound"
            tool="Framer"
            logo={<Logo domain="framer.com" />}
            onApprove={() => undefined}
            onDeny={() => undefined}
          />
        </div>
      </Section>

      <Section
        title="Opt up — explicit scope"
        hint="Static preview: scope selection is live locally, but approve and deny do not change page state"
      >
        <div className="max-w-[420px]">
          <SoftwareConnectCard
            app="Profound"
            tool="Framer"
            logo={<Logo domain="framer.com" />}
            defaultScope="always"
            onApprove={() => undefined}
            onDeny={() => undefined}
          />
        </div>
      </Section>

      <Section title="Pending — other tools" hint="Static preview: approval actions do not change page state">
        <div className="flex max-w-[420px] flex-col gap-3">
          <SoftwareConnectCard
            app="Profound"
            tool="Slack"
            logo={<Logo domain="slack.com" />}
            onApprove={() => undefined}
            onDeny={() => undefined}
          />
          <SoftwareConnectCard
            app="Profound"
            tool="Figma"
            logo={<Logo domain="figma.com" />}
            onApprove={() => undefined}
            onDeny={() => undefined}
          />
        </div>
      </Section>

      <Section title="Monogram fallback" hint="No logo passed; approval actions are static-preview callbacks">
        <div className="max-w-[420px]">
          <SoftwareConnectCard
            app="Profound"
            tool="Notion"
            onApprove={() => undefined}
            onDeny={() => undefined}
          />
        </div>
      </Section>

      <Section title="Resolved states">
        <div className="flex max-w-[420px] flex-col gap-3">
          <SoftwareConnectCard
            app="Profound"
            tool="Framer"
            logo={<Logo domain="framer.com" />}
            status="connected"
          />
          <SoftwareConnectCard
            app="Profound"
            tool="Framer"
            logo={<Logo domain="framer.com" />}
            status="denied"
          />
        </div>
      </Section>

      <Section title="Interactive" hint="Approve (any scope) or deny, then reset">
        <div className="max-w-[420px]">
          <InteractiveDemo />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
