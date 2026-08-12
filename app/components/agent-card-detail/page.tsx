import { AgentCardDetail } from "@/components/agent-setup/agent-card-detail";
import {
  CONNECTION_META,
  HANDOFF_META,
  LIFECYCLE_META,
  PERMISSION_TONE_CLASS,
} from "@/components/agent-setup/setup-states";
import { StatusPill } from "@/components/agent/status-pill";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

export default function Page() {
  return (
    <PlaygroundShell
      title="Agent card detail"
      description="The full identity card for a single agent — the panel that opens from a registry row. Carries description, capabilities, skills, supported modalities, auth, endpoint, and owner."
      breadcrumb={[{ label: "Agent card detail" }]}
    >
      <Section title="Connected agent">
        <div className="max-w-[480px]">
          <AgentCardDetail
            name="Plan & dispatch"
            provider="Anthropic · claude-opus-4-7"
            status="connected"
            description="Top-level orchestrator. Decomposes missions into tasks, assigns them to the crew, and verifies completion against the contract before closing a mission."
            capabilities={["Planning", "Delegation", "Verification", "Summarisation"]}
            skills={["plan", "delegate", "summarise", "rate-limit", "branch"]}
            modalities={["text", "structured"]}
            auth="oauth"
            endpoint="https://api.fleet.internal/agents/plan"
            owner="platform-team"
          />
        </div>
      </Section>

      <Section title="Permission-limited agent">
        <div className="max-w-[480px]">
          <AgentCardDetail
            name="Sandbox runner"
            provider="Self-hosted · firecracker"
            status="permission-limited"
            description="Executes generated code inside an isolated micro-VM. Currently restricted to read-only filesystem mounts until the egress policy is reviewed."
            capabilities={["Code execution", "Sandboxing"]}
            skills={["shell", "python", "node"]}
            modalities={["text", "files"]}
            auth="api-key"
            endpoint="https://sandbox.internal/run"
            owner="security-team"
          />
        </div>
      </Section>

      <Section
        title="Shared setup state vocabulary"
        hint="The supporting source centralises the labels and tones reused across setup components"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            ["Connection", CONNECTION_META],
            ["Lifecycle", LIFECYCLE_META],
            ["Handoff", HANDOFF_META],
          ].map(([title, states]) => (
            <div key={title as string}>
              <h3 className="mb-2 text-[11px] font-medium uppercase tracking-[0.06em] text-tertiary">
                {title as string}
              </h3>
              <div className="flex flex-wrap gap-2">
                {Object.entries(states).map(([state, meta]) => (
                  <StatusPill
                    key={state}
                    status={meta.pill}
                    label={meta.label}
                  />
                ))}
              </div>
            </div>
          ))}
          <div>
            <h3 className="mb-2 text-[11px] font-medium uppercase tracking-[0.06em] text-tertiary">
              Permission tone
            </h3>
            <div className="flex flex-wrap gap-3 text-[12px] font-medium">
              {Object.entries(PERMISSION_TONE_CLASS).map(([tone, className]) => (
                <span key={tone} className={className}>
                  {tone}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
